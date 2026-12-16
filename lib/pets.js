import { connectDB } from "./db.js";
import Pet, { SPECIES } from "../models/Pet.js";
import { clean, safeUrl } from "./api.js";
import { isObjectId } from "./format.js";

export function petFields(b) {
  return {
    name: clean(b.name, 60),
    species: SPECIES.includes(b.species) ? b.species : "Dog",
    breed: clean(b.breed, 80),
    age: clean(b.age, 40),
    weight: clean(b.weight, 40),
    notes: clean(b.notes, 500),
    photoUrl: safeUrl(b.photoUrl),
  };
}

/** Returns the pet only if it belongs to the user (admins may read any). */
export async function ownedPet(id, user) {
  if (!isObjectId(id)) return null;
  await connectDB();
  const pet = await Pet.findById(id);
  if (!pet) return null;
  if (user.role !== "admin" && String(pet.ownerId) !== user.id) return null;
  return pet;
}
