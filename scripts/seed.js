// Populates the database with sample owners, pets, vaccination records and clinics.
//   npm run seed            -> add/refresh sample data (safe to re-run)
//   npm run seed -- --reset -> wipe all PawPoint collections first
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../lib/db.js";
import { defaultHours } from "../lib/clinicHours.js";
import { IMG } from "../lib/images.js";
import User from "../models/User.js";
import Pet from "../models/Pet.js";
import VaccinationRecord from "../models/VaccinationRecord.js";
import Clinic from "../models/Clinic.js";
import Reminder from "../models/Reminder.js";
import ChatLog from "../models/ChatLog.js";

const DAY = 864e5;
const ago = (d) => new Date(Date.now() - d * DAY);
const ahead = (d) => new Date(Date.now() + d * DAY);
const all24 = Object.fromEntries(["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map((d) => [d, ["00:00", "24:00"]]));

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "admin@pawpoint.test").toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ChangeMe123!";
const DEMO_PASSWORD = "demo12345";

async function upsertUser({ name, email, role = "pet_owner", password, createdAt }) {
  let u = await User.findOne({ email });
  if (!u) u = await User.create({ name, email, role, passwordHash: await bcrypt.hash(password, 12), approvalStatus: "approved", emailVerified: true, createdAt });
  return u;
}

async function main() {
  await connectDB();
  if (process.argv.includes("--reset")) {
    await Promise.all([User, Pet, VaccinationRecord, Clinic, Reminder, ChatLog].map((m) => m.deleteMany({})));
    console.log("Collections cleared.");
  }

  // ---- Users ----
  const admin = await upsertUser({ name: "Ahmad Admin", email: ADMIN_EMAIL, role: "admin", password: ADMIN_PASSWORD });
  const owners = {
    ahmad: await upsertUser({ name: "Ahmad Naeem", email: "demo@pawpoint.test", password: DEMO_PASSWORD, createdAt: ago(0) }),
    sara: await upsertUser({ name: "Sara Khan", email: "sara.khan@pawpoint.test", password: DEMO_PASSWORD, createdAt: ago(1) }),
    bilal: await upsertUser({ name: "Bilal Ahmed", email: "bilal.a@pawpoint.test", password: DEMO_PASSWORD, createdAt: ago(2) }),
    hina: await upsertUser({ name: "Hina Raza", email: "hina.raza@pawpoint.test", password: DEMO_PASSWORD, createdAt: ago(3) }),
    usman: await upsertUser({ name: "Usman Tariq", email: "usman.t@pawpoint.test", password: DEMO_PASSWORD, createdAt: ago(5) }),
  };

  // ---- Pets ----
  const petDefs = [
    { key: "bruno", owner: "ahmad", name: "Bruno", species: "Dog", breed: "Labrador", age: "2 years", weight: "24 kg", photoUrl: IMG.dog },
    { key: "milo", owner: "sara", name: "Milo", species: "Cat", breed: "Tabby cat", age: "1 year", weight: "4 kg", photoUrl: IMG.kitten },
    { key: "coco", owner: "bilal", name: "Coco", species: "Rabbit", breed: "Holland Lop", age: "8 months", weight: "1.6 kg", photoUrl: IMG.rabbit },
    { key: "kiwi", owner: "hina", name: "Kiwi", species: "Bird", breed: "Macaw", age: "3 years", weight: "1.1 kg", photoUrl: IMG.macaw },
    { key: "simba", owner: "usman", name: "Simba", species: "Dog", breed: "Dalmatian", age: "4 years", weight: "27 kg", photoUrl: IMG.dalmatian },
  ];
  const pets = {};
  for (const d of petDefs) {
    const created = owners[d.owner].createdAt;
    let p = await Pet.findOne({ ownerId: owners[d.owner]._id, name: d.name });
    if (!p) p = await Pet.create({ ownerId: owners[d.owner]._id, name: d.name, species: d.species, breed: d.breed, age: d.age, weight: d.weight, photoUrl: d.photoUrl, createdAt: created });
    pets[d.key] = p;
  }

  // ---- Vaccination records (rebuilt each run so due dates stay relative to "today") ----
  await VaccinationRecord.deleteMany({ petId: { $in: Object.values(pets).map((p) => p._id) } });
  const v = (pet, vaccineName, dateGiven, nextDueDate, status) => ({ petId: pets[pet]._id, vaccineName, dateGiven, nextDueDate, status, ...(status === "verified" ? { reviewedAt: ago(1), reviewedBy: admin._id } : {}) });
  await VaccinationRecord.insertMany([
    v("bruno", "Rabies", ago(353), ahead(12), "verified"),
    v("bruno", "DHPPi", ago(120), ahead(245), "verified"),
    v("bruno", "Bordetella", ago(90), ahead(275), "verified"),
    v("milo", "FVRCP", ago(1), ahead(364), "pending"),
    v("coco", "RHDV", ago(380), ahead(-15), "verified"),
    v("coco", "RHDV (2nd dose)", ago(2), ahead(363), "pending"),
    v("kiwi", "Avian health check", ago(3), undefined, "pending"),
    v("simba", "Rabies", ago(200), ahead(165), "verified"),
    v("simba", "DHPPi", ago(200), ahead(165), "verified"),
  ]);
  await Reminder.deleteMany({ petId: { $in: Object.values(pets).map((p) => p._id) } }); // regenerated on dashboard load

  // ---- Clinics (Pakistan, matching the design copy) ----
  const clinics = [
    { name: "City Vet Clinic", address: "Gulshan-e-Iqbal, Karachi", lat: 24.9215, lng: 67.0924, phone: "+92 21 3499 0001", hours: all24, photoUrl: IMG.vetCat, status: "verified" },
    { name: "PetCare Grooming & Vet", address: "DHA Phase 6, Karachi", lat: 24.8, lng: 67.0645, phone: "+92 21 3589 0002", hours: defaultHours("10:00", "19:00"), photoUrl: IMG.dogVet, status: "pending", createdAt: ago(1) },
    { name: "Happy Paws Clinic", address: "Bahria Town, Lahore", lat: 31.3672, lng: 74.1816, phone: "+92 42 3572 0003", hours: all24, photoUrl: IMG.dog, status: "verified" },
    { name: "Whiskers Animal Hospital", address: "F-7 Markaz, Islamabad", lat: 33.7215, lng: 73.0559, phone: "+92 51 2651 0004", hours: defaultHours("09:00", "17:00", ["sun"]), photoUrl: IMG.kitten, status: "verified" },
    { name: "Green Valley Vet", address: "Model Town, Lahore", lat: 31.4833, lng: 74.3269, phone: "+92 42 3586 0005", hours: defaultHours("08:00", "22:00", []), photoUrl: IMG.rabbit, status: "verified" },
    { name: "Exotic & Avian Care", address: "Clifton, Karachi", lat: 24.8138, lng: 67.0301, phone: "+92 21 3587 0006", hours: defaultHours("09:00", "18:00"), photoUrl: IMG.macaw, status: "pending", createdAt: ago(2) },
  ];
  for (const c of clinics) {
    await Clinic.updateOne(
      { name: c.name },
      { $set: { ...c, ...(c.status === "verified" ? { reviewedAt: ago(1), reviewedBy: admin._id } : {}) } },
      { upsert: true, timestamps: false }
    );
  }

  // ---- A couple of chat logs for the admin page ----
  if (!(await ChatLog.countDocuments())) {
    await ChatLog.create([
      { userId: owners.sara._id, petId: pets.milo._id, severity: "mild", messages: [
        { role: "user", content: "my cat is limping a little" },
        { role: "assistant", content: "How long has Milo been limping, and is he putting any weight on the leg?" },
        { role: "user", content: "since this morning, he still walks on it" },
        { role: "assistant", content: "That sounds mild. Rest him, keep him indoors, and watch for swelling.\n- Limit jumping and stairs\n- Check the paw for thorns or cuts\n- See a vet if it lasts beyond 24 hours", severity: "mild" },
      ] },
      { userId: owners.ahmad._id, petId: pets.bruno._id, severity: "emergency", messages: [
        { role: "user", content: "my dog ate chocolate" },
        { role: "assistant", content: "This sounds like an emergency. Please take Bruno to the nearest open vet clinic right now.\n- Call the clinic on your way\n- Bring the wrapper", severity: "emergency" },
      ] },
    ]);
  }

  console.log("\nSeed complete.");
  console.log(`  Admin login : ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`  Demo owner  : demo@pawpoint.test / ${DEMO_PASSWORD}  (Bruno's dashboard)`);
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
