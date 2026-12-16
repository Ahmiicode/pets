import { connectDB } from "./db.js";
import Reminder from "../models/Reminder.js";
import VaccinationRecord from "../models/VaccinationRecord.js";
import Pet from "../models/Pet.js";

const CHECKUP_MONTHS = 12;

/**
 * Recomputes reminders for a pet from its stored due dates:
 *  - one per vaccination record with a nextDueDate (not rejected)
 *  - one annual checkup, 12 months after the most recent verified shot (or pet creation)
 * Idempotent: upserts by (petId, key) and removes reminders whose source disappeared.
 */
export async function syncReminders(petId) {
  await connectDB();
  const [pet, records] = await Promise.all([
    Pet.findById(petId).lean(),
    VaccinationRecord.find({ petId, status: { $ne: "rejected" } }).lean(),
  ]);
  if (!pet) return;

  const wanted = [];
  for (const r of records) {
    if (r.nextDueDate) {
      wanted.push({ key: `vacc:${r._id}`, type: `${r.vaccineName} booster`, detail: "Vaccination due", dueDate: r.nextDueDate });
    }
  }
  const last = records.filter((r) => r.status === "verified").map((r) => new Date(r.dateGiven)).sort((a, b) => b - a)[0];
  const base = last || new Date(pet.createdAt);
  const checkup = new Date(base);
  checkup.setMonth(checkup.getMonth() + CHECKUP_MONTHS);
  wanted.push({ key: "checkup", type: "Annual checkup", detail: "Recommended every 12 months", dueDate: checkup });

  // One round-trip for all upserts (was one per reminder), and the cleanup runs alongside it.
  await Promise.all([
    Reminder.bulkWrite(
      wanted.map((w) => ({
        updateOne: {
          filter: { petId: pet._id, key: w.key },
          update: { $set: { type: w.type, detail: w.detail, dueDate: w.dueDate } },
          upsert: true,
        },
      })),
      { ordered: false },
    ),
    Reminder.deleteMany({ petId: pet._id, key: { $nin: wanted.map((w) => w.key) } }),
  ]);
}

/** Upcoming (and overdue) reminders for a pet, soonest first. */
export async function getReminders(petId, limit = 6) {
  await syncReminders(petId);
  const horizon = new Date();
  horizon.setMonth(horizon.getMonth() + 6);
  const list = await Reminder.find({ petId, dueDate: { $lte: horizon } }).sort({ dueDate: 1 }).limit(limit).lean();
  return list.map((r) => ({ id: String(r._id), type: r.type, detail: r.detail, dueDate: r.dueDate, kind: r.key === "checkup" ? "checkup" : "vaccine" }));
}
