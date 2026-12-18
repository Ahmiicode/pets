// Creates (or updates) the admin account from .env.local. Safe to re-run.
//   npm run create-admin
// Reads ADMIN_EMAIL, ADMIN_PASSWORD and optional ADMIN_NAME. Re-running with a new ADMIN_PASSWORD resets the password.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../lib/db.js";
import User from "../models/User.js";

const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const name = process.env.ADMIN_NAME || "PawPoint Admin";

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
  console.error("Set a valid ADMIN_EMAIL in .env.local first.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("Set ADMIN_PASSWORD in .env.local (at least 10 characters).");
  process.exit(1);
}

await connectDB();
const passwordHash = await bcrypt.hash(password, 12);
const existing = await User.findOne({ email });
if (existing) {
  existing.role = "admin";
  existing.approvalStatus = "approved";
  existing.emailVerified = true;
  existing.passwordHash = passwordHash;
  existing.verifyTokenHash = undefined;
  existing.verifyExpires = undefined;
  await existing.save();
  console.log(`Updated existing account -> admin: ${email}`);
} else {
  await User.create({ name, email, passwordHash, role: "admin", approvalStatus: "approved", emailVerified: true });
  console.log(`Created admin account: ${email}`);
}
await mongoose.disconnect();
