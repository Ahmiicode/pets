import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson, clean, safeUrl } from "@/lib/api";
import { listVerifiedClinics, defaultHours, DAYS } from "@/lib/clinics";
import Clinic from "@/models/Clinic";

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const lat = parseFloat(sp.get("lat"));
  const lng = parseFloat(sp.get("lng"));
  const clinics = await listVerifiedClinics({ lat, lng });
  return ok({ clinics });
}

function parseHours(h) {
  if (!h || typeof h !== "object") return defaultHours();
  const out = {};
  for (const d of DAYS) {
    const v = h[d];
    out[d] = Array.isArray(v) && /^\d{2}:\d{2}$/.test(v[0]) && /^\d{2}:\d{2}$/.test(v[1]) ? [v[0], v[1]] : null;
  }
  return out;
}

// Logged-in users register a clinic -> "pending" until an admin approves it.
// Admins may create a clinic directly as "verified".
export async function POST(req) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");

  const name = clean(b.name, 120);
  const address = clean(b.address, 200);
  const lat = Number(b.lat);
  const lng = Number(b.lng);
  if (!name || !address) return fail("Clinic name and address are required.");
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180)
    return fail("Enter a valid latitude and longitude.");

  await connectDB();
  const clinic = await Clinic.create({
    name,
    address,
    lat,
    lng,
    phone: clean(b.phone, 40),
    hours: parseHours(b.hours),
    photoUrl: safeUrl(b.photoUrl),
    documentUrl: safeUrl(b.documentUrl),
    submittedBy: user.id,
    status: user.role === "admin" && b.status === "verified" ? "verified" : "pending",
    ...(user.role === "admin" && b.status === "verified" ? { reviewedAt: new Date(), reviewedBy: user.id } : {}),
  });
  return ok({ clinic }, 201);
}
