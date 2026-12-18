import { connectDB } from "./db.js";
import { clean, safeUrl } from "./api.js";
import { isObjectId } from "./format.js";
import { defaultHours } from "./clinicHours.js";
import { isOpenNow, openLabel } from "./clinics.js";
import { SPECIALTIES, WEEK } from "./directoryMeta.js";
import { sendDecisionEmail } from "./mail.js";
import User from "../models/User.js";
import VetProfile from "../models/VetProfile.js";
import ShopProfile from "../models/ShopProfile.js";
import Review from "../models/Review.js";
import Clinic from "../models/Clinic.js";
import Pet from "../models/Pet.js";

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MODELS = { vet: VetProfile, shop: ShopProfile };

/* ------------------------------------------------------------------ input validation */

/** Digits only, with country code (e.g. 923001234567). "" if empty, null if invalid. */
export function cleanWhatsapp(v) {
  const raw = typeof v === "string" ? v.trim() : "";
  if (!raw) return "";
  const d = raw.replace(/\D/g, "").replace(/^00/, "");
  return d.length >= 8 && d.length <= 15 ? d : null;
}

function coords(b) {
  const blank = (v) => v === "" || v == null || (typeof v === "string" && !v.trim());
  if (blank(b.latitude) || blank(b.longitude)) return null; // Number("") is 0 — don't let an empty box become (0, 0)
  const latitude = Number(b.latitude), longitude = Number(b.longitude);
  const okLat = Number.isFinite(latitude) && latitude >= -90 && latitude <= 90;
  const okLng = Number.isFinite(longitude) && longitude >= -180 && longitude <= 180;
  return okLat && okLng ? { latitude, longitude } : null;
}

export function parseVetInput(b) {
  const clinicName = clean(b.clinicName, 120);
  const address = clean(b.address, 200);
  const c = coords(b);
  const whatsappNumber = cleanWhatsapp(b.whatsappNumber);
  const licenseDocUrl = safeUrl(b.licenseDocUrl);
  const registrationDocUrl = safeUrl(b.registrationDocUrl);
  if (!clinicName || !address) return { error: "Clinic name and address are required." };
  if (!c) return { error: "Set your clinic location (use my current location, or enter latitude and longitude)." };
  if (whatsappNumber === null) return { error: "Enter the WhatsApp number with country code, e.g. 923001234567." };
  if (!HHMM.test(b.opensAt) || !HHMM.test(b.closesAt)) return { error: "Enter valid opening and closing times." };
  if (!licenseDocUrl || !registrationDocUrl) return { error: "Upload both your clinic licence and your vet registration document." };
  return {
    fields: {
      clinicName, address, phone: clean(b.phone, 40), ...c,
      opensAt: b.opensAt, closesAt: b.closesAt,
      closedDays: (Array.isArray(b.closedDays) ? b.closedDays : []).filter((d) => WEEK.includes(d)),
      specialties: [...new Set((Array.isArray(b.specialties) ? b.specialties : []).filter((s) => SPECIALTIES.includes(s)))],
      licenseDocUrl, registrationDocUrl, photoUrl: safeUrl(b.photoUrl), whatsappNumber,
    },
  };
}

export function parseShopInput(b) {
  const shopName = clean(b.shopName, 120);
  const address = clean(b.address, 200);
  const c = coords(b);
  const whatsappNumber = cleanWhatsapp(b.whatsappNumber);
  const licenseDocUrl = safeUrl(b.licenseDocUrl);
  if (!shopName || !address) return { error: "Shop name and address are required." };
  if (!c) return { error: "Set your shop location (use my current location, or enter latitude and longitude)." };
  if (whatsappNumber === null) return { error: "Enter the WhatsApp number with country code, e.g. 923001234567." };
  if (!licenseDocUrl) return { error: "Upload your shop licence." };
  const raw = Array.isArray(b.products) ? b.products.slice(0, 100) : [];
  const products = [];
  for (const p of raw) {
    const name = clean(p?.name, 120);
    if (!name && !p?.price) continue; // ignore an untouched blank row
    const price = Number(p?.price);
    if (!name) return { error: "Every product needs a name." };
    if (!Number.isFinite(price) || price < 0 || price > 10_000_000) return { error: `Enter a valid price for "${name}".` };
    products.push({ name, price, description: clean(p.description, 500), photoUrl: safeUrl(p.photoUrl), inStock: p.inStock !== false });
  }
  return { fields: { shopName, address, phone: clean(b.phone, 40), ...c, photoUrl: safeUrl(b.photoUrl), licenseDocUrl, whatsappNumber, products } };
}

/* ------------------------------------------------------------------ map sync + ratings */

/** Keeps the public clinic map in step with vets: an approved vet gets a map entry, anyone else loses it. */
export async function syncVetClinic(profile) {
  await connectDB();
  if (!profile.verified) return void (await Clinic.deleteMany({ vetProfileId: profile._id }));
  await Clinic.findOneAndUpdate(
    { vetProfileId: profile._id },
    {
      name: profile.clinicName, address: profile.address, phone: profile.phone,
      lat: profile.latitude, lng: profile.longitude,
      hours: defaultHours(profile.opensAt, profile.closesAt, profile.closedDays),
      photoUrl: profile.photoUrl, documentUrl: profile.licenseDocUrl,
      status: "verified", reviewedAt: new Date(), submittedBy: profile.user, vetProfileId: profile._id,
    },
    { upsert: true }
  );
}

export async function recalcRating(type, targetId) {
  const [r] = await Review.aggregate([
    { $match: { targetType: type, target: targetId } },
    { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } },
  ]);
  await MODELS[type].updateOne({ _id: targetId }, { rating: r ? Math.round(r.avg * 10) / 10 : 0, reviewCount: r ? r.n : 0 });
}

/* ------------------------------------------------------------------ admin decisions */

/**
 * Approve or reject a vet / shop account. `userId` is the User _id.
 * Approving needs a submitted profile with its documents; it sets approvalStatus "approved" and verified true.
 */
export async function decideAccount({ type, userId, action, reason, origin }) {
  if (!MODELS[type] || !isObjectId(userId)) return { error: "Invalid request.", status: 400 };
  await connectDB();
  const user = await User.findById(userId);
  if (!user || user.role !== type) return { error: "Account not found.", status: 404 };
  const profile = await MODELS[type].findOne({ user: user._id });
  const approve = action === "approve";
  if (approve) {
    if (!profile) return { error: "This account hasn't submitted its profile yet.", status: 409 };
    const docs = type === "vet" ? profile.licenseDocUrl && profile.registrationDocUrl : profile.licenseDocUrl;
    if (!docs) return { error: "Required documents are missing, so this can't be approved.", status: 409 };
  } else if (!clean(reason, 300)) {
    return { error: "Please give a reason for rejecting.", status: 400 };
  }

  user.approvalStatus = approve ? "approved" : "rejected";
  user.rejectionReason = approve ? "" : clean(reason, 300);
  await user.save();
  if (profile) {
    profile.verified = approve;
    await profile.save();
    if (type === "vet") await syncVetClinic(profile);
  }
  sendDecisionEmail({
    to: user.email, name: user.name, kind: type, approved: approve, reason: user.rejectionReason,
    link: `${origin}/onboarding/${type}`,
  }).catch((e) => console.error("Decision email failed:", e?.message || e)); // never block the decision on SMTP
  return { status: user.approvalStatus };
}

export async function decidePet({ petId, action, reason }) {
  if (!isObjectId(petId)) return { error: "Invalid request.", status: 400 };
  const approve = action === "approve";
  if (!approve && !clean(reason, 300)) return { error: "Please give a reason for rejecting.", status: 400 };
  await connectDB();
  const pet = await Pet.findOneAndUpdate(
    { _id: petId, listedForMatch: true },
    { approvalStatus: approve ? "approved" : "rejected", rejectionReason: approve ? "" : clean(reason, 300) },
    { new: true }
  );
  return pet ? { status: pet.approvalStatus } : { error: "That listing no longer exists.", status: 404 };
}

/* ------------------------------------------------------------------ public queries (approved only) */

const rate = (n) => Math.round((n || 0) * 10) / 10;

export function publicVet(p) {
  const hours = defaultHours(p.opensAt, p.closesAt, p.closedDays);
  return {
    id: String(p._id), name: p.clinicName, address: p.address, phone: p.phone, photoUrl: p.photoUrl,
    lat: p.latitude, lng: p.longitude, specialties: p.specialties || [], whatsappNumber: p.whatsappNumber,
    rating: rate(p.rating), reviewCount: p.reviewCount || 0,
    opensAt: p.opensAt, closesAt: p.closesAt, closedDays: p.closedDays || [],
    open: isOpenNow({ hours }), openLabel: openLabel({ hours }),
  };
}

export function publicShop(p) {
  return {
    id: String(p._id), name: p.shopName, address: p.address, phone: p.phone, photoUrl: p.photoUrl,
    lat: p.latitude, lng: p.longitude, whatsappNumber: p.whatsappNumber,
    rating: rate(p.rating), reviewCount: p.reviewCount || 0,
    products: (p.products || []).map((x) => ({ id: String(x._id), name: x.name, price: x.price, description: x.description, photoUrl: x.photoUrl, inStock: x.inStock !== false })),
  };
}

const best = { rating: -1, reviewCount: -1, createdAt: -1 };

export async function listVets({ q, specialty, location, limit = 60 } = {}) {
  await connectDB();
  const f = { verified: true };
  if (q) f.$or = [{ clinicName: new RegExp(esc(q), "i") }, { specialties: new RegExp(esc(q), "i") }];
  if (location) f.address = new RegExp(esc(location), "i");
  if (SPECIALTIES.includes(specialty)) f.specialties = specialty;
  return (await VetProfile.find(f).sort(best).limit(limit).lean()).map(publicVet);
}

export async function listShops({ q, location, limit = 60 } = {}) {
  await connectDB();
  const f = { verified: true };
  if (q) f.$or = [{ shopName: new RegExp(esc(q), "i") }, { "products.name": new RegExp(esc(q), "i") }];
  if (location) f.address = new RegExp(esc(location), "i");
  return (await ShopProfile.find(f).sort(best).limit(limit).lean()).map(publicShop);
}

/** Only an approved listing, or null (callers answer 404 — a pending profile must look like it doesn't exist). */
export async function getPublic(type, id) {
  if (!isObjectId(id)) return null;
  await connectDB();
  const p = await MODELS[type].findOne({ _id: id, verified: true }).lean();
  return p ? (type === "vet" ? publicVet(p) : publicShop(p)) : null;
}

export async function listReviews(type, targetId, limit = 50) {
  await connectDB();
  const rows = await Review.find({ targetType: type, target: targetId }).sort({ createdAt: -1 }).limit(limit).populate("author", "name").lean();
  return rows.map((r) => ({ id: String(r._id), rating: r.rating, comment: r.comment, at: r.createdAt, author: (r.author?.name || "A PawPoint user").split(" ")[0] }));
}

/** Find a Match: the approval filter lives in the query itself, so nothing unapproved can reach the client. */
export async function listMatches({ species, matchType, q, limit = 60 } = {}) {
  await connectDB();
  const f = { listedForMatch: true, approvalStatus: "approved" };
  if (["breeding", "playdate"].includes(matchType)) f.matchType = { $in: [matchType, "both"] };
  if (species) f.species = String(species);
  if (q) f.$or = [{ name: new RegExp(esc(q), "i") }, { breed: new RegExp(esc(q), "i") }, { location: new RegExp(esc(q), "i") }];
  const pets = await Pet.find(f).sort({ updatedAt: -1 }).limit(limit).populate("ownerId", "name").lean();
  return pets.map((p) => ({
    id: String(p._id), name: p.name, species: p.species, breed: p.breed, age: p.age, photoUrl: p.photoUrl,
    location: p.location, matchType: p.matchType, owner: (p.ownerId?.name || "").split(" ")[0],
    ownerId: p.ownerId?._id ? String(p.ownerId._id) : "",
  }));
}

/** One approved Find-a-Match listing, or null. */
export async function getMatch(id) {
  if (!isObjectId(id)) return null;
  await connectDB();
  const p = await Pet.findOne({ _id: id, listedForMatch: true, approvalStatus: "approved" }).populate("ownerId", "name").lean();
  if (!p) return null;
  return {
    id: String(p._id), name: p.name, species: p.species, breed: p.breed, age: p.age, weight: p.weight, notes: p.notes,
    photoUrl: p.photoUrl, location: p.location, matchType: p.matchType,
    owner: (p.ownerId?.name || "").split(" ")[0], ownerId: p.ownerId?._id ? String(p.ownerId._id) : "",
  };
}
