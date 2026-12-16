import { connectDB } from "./db.js";
import Clinic from "../models/Clinic.js";
import { distanceKm } from "./geo.js";

import { DAYS, defaultHours } from "./clinicHours.js";
export { DAYS, defaultHours };
const TZ = process.env.CLINIC_TIMEZONE || "Asia/Karachi";

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

function localParts(now) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return { day: get("weekday").toLowerCase().slice(0, 3), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function isOpenNow(clinic, now = new Date()) {
  const hours = clinic.hours || {};
  const { day, minutes } = localParts(now);
  const today = hours[day];
  if (!today) return false;
  return minutes >= toMin(today[0]) && minutes < toMin(today[1]);
}

const label12 = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  const ap = h >= 12 && h < 24 ? "pm" : "am";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hr}:${String(m).padStart(2, "0")}${ap}` : `${hr}${ap}`;
};

/** "Open now" or "Closed · opens 9am" (matches the admin design copy). */
export function openLabel(clinic, now = new Date()) {
  if (isOpenNow(clinic, now)) return "Open now";
  const hours = clinic.hours || {};
  const { day, minutes } = localParts(now);
  const idx = DAYS.indexOf(day);
  for (let i = 0; i < 8; i++) {
    const d = DAYS[(idx + i) % 7];
    const h = hours[d];
    if (!h) continue;
    if (i === 0 && minutes >= toMin(h[0])) continue; // already past today's opening
    const when = i === 0 ? "" : i === 1 ? "tomorrow " : `${d[0].toUpperCase()}${d.slice(1)} `;
    return `Closed · opens ${when}${label12(h[0])}`;
  }
  return "Closed";
}

/** Verified clinics with computed open flag and (optional) distance, nearest first. */
export async function listVerifiedClinics({ lat, lng, now = new Date() } = {}) {
  await connectDB();
  const docs = await Clinic.find({ status: "verified" }).lean();
  const hasPos = Number.isFinite(lat) && Number.isFinite(lng);
  const list = docs.map((c) => ({
    id: String(c._id),
    name: c.name,
    address: c.address,
    phone: c.phone,
    lat: c.lat,
    lng: c.lng,
    photoUrl: c.photoUrl,
    open: isOpenNow(c, now),
    openLabel: openLabel(c, now),
    distanceKm: hasPos ? distanceKm(lat, lng, c.lat, c.lng) : null,
  }));
  if (hasPos) list.sort((a, b) => a.distanceKm - b.distanceKm);
  else list.sort((a, b) => Number(b.open) - Number(a.open) || a.name.localeCompare(b.name));
  return list;
}

export async function nearestOpenClinic({ lat, lng } = {}) {
  const list = await listVerifiedClinics({ lat, lng });
  return list.find((c) => c.open) || null;
}
