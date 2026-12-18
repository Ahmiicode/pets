import mongoose from "mongoose";

export const SPECIES = ["Dog", "Cat", "Bird", "Rabbit", "Other"];

const PetSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    species: { type: String, enum: SPECIES, default: "Dog" },
    breed: { type: String, trim: true, default: "" },
    age: { type: String, trim: true, default: "" },
    weight: { type: String, trim: true, default: "" },
    photoUrl: { type: String, default: "" },
    notes: { type: String, trim: true, default: "" },
    // "Find a Match" listing. Nothing is public until an admin sets approvalStatus to "approved".
    location: { type: String, trim: true, default: "" },
    latitude: { type: Number },
    longitude: { type: Number },
    listedForMatch: { type: Boolean, default: false, index: true },
    matchType: { type: String, enum: ["breeding", "playdate", "both"] },
    approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectionReason: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Pet || mongoose.model("Pet", PetSchema);
