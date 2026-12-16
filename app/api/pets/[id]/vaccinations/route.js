import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson, clean, safeUrl } from "@/lib/api";
import { ownedPet } from "@/lib/pets";
import VaccinationRecord from "@/models/VaccinationRecord";

const parseDate = (v) => {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

export async function GET(_req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const pet = await ownedPet((await params).id, user);
  if (!pet) return fail("Pet not found.", 404);
  await connectDB();
  const records = await VaccinationRecord.find({ petId: pet._id }).sort({ dateGiven: -1 }).lean();
  return ok({ records });
}

// Owners submit a record (optionally with a certificate photo/PDF). It starts as "pending"
// and only counts as verified once an admin approves it in the Verification Queue.
export async function POST(req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const pet = await ownedPet((await params).id, user);
  if (!pet) return fail("Pet not found.", 404);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");

  const vaccineName = clean(b.vaccineName, 100);
  const dateGiven = parseDate(b.dateGiven);
  const nextDueDate = b.nextDueDate ? parseDate(b.nextDueDate) : null;
  if (!vaccineName) return fail("Enter the vaccine name.");
  if (!dateGiven) return fail("Enter the date the vaccine was given.");
  if (dateGiven > new Date()) return fail("The date given can't be in the future.");
  if (b.nextDueDate && !nextDueDate) return fail("The next due date isn't valid.");
  if (nextDueDate && nextDueDate <= dateGiven) return fail("The next due date must be after the date given.");

  await connectDB();
  const record = await VaccinationRecord.create({
    petId: pet._id,
    vaccineName,
    dateGiven,
    nextDueDate: nextDueDate || undefined,
    certificateUrl: safeUrl(b.certificateUrl),
    status: "pending",
  });
  return ok({ record }, 201);
}
