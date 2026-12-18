import mongoose from "mongoose";

const VetProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    clinicName: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    opensAt: { type: String, default: "09:00" },   // "HH:MM", clinic local time
    closesAt: { type: String, default: "20:00" },
    closedDays: { type: [String], default: ["sun"] }, // mon…sun
    licenseDocUrl: { type: String, default: "" },
    registrationDocUrl: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    specialties: { type: [String], default: [] },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    verified: { type: Boolean, default: false, index: true }, // true only while an admin has approved it
    whatsappNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.VetProfile || mongoose.model("VetProfile", VetProfileSchema);
