import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson } from "@/lib/api";
import { petFields, applyMatch } from "@/lib/pets";
import Pet from "@/models/Pet";

export async function GET() {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  await connectDB();
  const pets = await Pet.find({ ownerId: user.id }).sort({ createdAt: 1 }).lean();
  return ok({ pets });
}

export async function POST(req) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const f = petFields(b);
  if (!f.name) return fail("Please give your pet a name.");
  await connectDB();
  if (user.role !== "pet_owner" && user.role !== "admin") return fail("Only pet owner accounts can add pets.", 403);
  const pet = new Pet({ ...f, ownerId: user.id });
  applyMatch(pet, b, { name: pet.name, photoUrl: pet.photoUrl });
  await pet.save();
  return ok({ pet, redirect: `/dashboard?pet=${pet._id}` }, 201);
}
