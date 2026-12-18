import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["pet_owner", "vet", "shop", "admin"], default: "pet_owner", index: true },
    // Pet owners and admins are approved on creation; vet and shop accounts start "pending".
    approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    rejectionReason: { type: String, default: "" },
    emailVerified: { type: Boolean, default: false },
    verifyTokenHash: { type: String, index: true }, // sha256 of the emailed token (the raw token is never stored)
    verifyExpires: { type: Date },
    verifySentAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
