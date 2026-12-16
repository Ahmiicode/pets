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
  },
  { timestamps: true }
);

export default mongoose.models.Pet || mongoose.model("Pet", PetSchema);
