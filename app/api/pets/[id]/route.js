import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson } from "@/lib/api";
import { petFields, ownedPet, applyMatch } from "@/lib/pets";
import Pet from "@/models/Pet";
import VaccinationRecord from "@/models/VaccinationRecord";
import Reminder from "@/models/Reminder";

export async function GET(_req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const pet = await ownedPet((await params).id, user);
  if (!pet) return fail("Pet not found.", 404);
  return ok({ pet });
}

export async function PUT(req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const pet = await ownedPet((await params).id, user);
  if (!pet) return fail("Pet not found.", 404);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const f = petFields(b);
  if (!f.name) return fail("Please give your pet a name.");
  if (!b.photoUrl) delete f.photoUrl; // keep the old photo unless a new one was uploaded
  const prev = { name: pet.name, photoUrl: pet.photoUrl };
  pet.set(f);
  applyMatch(pet, b, prev);
  await pet.save();
  return ok({ pet, redirect: `/dashboard?pet=${pet._id}` });
}

export async function DELETE(_req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const pet = await ownedPet((await params).id, user);
  if (!pet) return fail("Pet not found.", 404);
  await connectDB();
  await Promise.all([
    VaccinationRecord.deleteMany({ petId: pet._id }),
    Reminder.deleteMany({ petId: pet._id }),
    pet.deleteOne(),
  ]);
  return ok({ redirect: "/dashboard" });
}
