import { connectDB } from "./db.js";
import Pet, { SPECIES } from "../models/Pet.js";
import { clean, safeUrl } from "./api.js";
import { isObjectId } from "./format.js";

const MATCH_TYPES = ["breeding", "playdate", "both"];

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

/**
 * Applies the "Find a Match" fields from a request onto a pet. Call it after pet.set(petFields), passing the
 * name/photo the pet had before. Listing (or changing a listing) sends it back to "pending" so an admin has to
 * approve it before it appears publicly; un-listing clears it.
 */
export function applyMatch(pet, b, prev) {
  const listed = b.listedForMatch === true;
  const matchType = MATCH_TYPES.includes(b.matchType) ? b.matchType : "both";
  const lat = Number(b.latitude), lng = Number(b.longitude);
  const hasPos = b.latitude !== "" && b.latitude != null && b.longitude !== "" && b.longitude != null &&
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const location = clean(b.location, 120);

  const changed =
    !pet.listedForMatch || pet.matchType !== matchType || pet.location !== location ||
    prev.name !== pet.name || prev.photoUrl !== pet.photoUrl;
  pet.set({ location, latitude: hasPos ? lat : undefined, longitude: hasPos ? lng : undefined, listedForMatch: listed, matchType: listed ? matchType : undefined });
  if (!listed) pet.approvalStatus = "pending";
  else if (changed) { pet.approvalStatus = "pending"; pet.rejectionReason = ""; }
}
