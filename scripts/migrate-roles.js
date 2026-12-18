// One-off: moves existing data to the role model with vet / shop.
//   "owner" -> "pet_owner", and pet owners + admins are marked approved.
// Safe to run more than once.  Usage: npm run migrate-roles
import mongoose from "mongoose";
import { connectDB } from "../lib/db.js";
import User from "../models/User.js";

await connectDB();
const col = User.collection; // raw collection: the schema enum no longer allows "owner"
const a = await col.updateMany({ role: "owner" }, { $set: { role: "pet_owner" } });
const b = await col.updateMany({ role: { $in: ["pet_owner", "admin"] }, approvalStatus: { $exists: false } }, { $set: { approvalStatus: "approved" } });
console.log(`roles renamed: ${a.modifiedCount}, accounts marked approved: ${b.modifiedCount}`);
await mongoose.disconnect();
