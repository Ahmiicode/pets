import mongoose from "mongoose";

// hours: { mon: ["09:00","20:00"], tue: [...], ..., sun: null }  (null = closed that day)
const ClinicSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    phone: { type: String, trim: true, default: "" },
    hours: { type: mongoose.Schema.Types.Mixed, default: {} },
    photoUrl: { type: String, default: "" },
    documentUrl: { type: String, default: "" }, // business licence / vet registration
    status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending", index: true },
    rejectionReason: { type: String, default: "" },
    reviewedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    vetProfileId: { type: mongoose.Schema.Types.ObjectId, ref: "VetProfile", index: true }, // set when this map entry mirrors an approved vet
  },
  { timestamps: true, minimize: false }
);

export default mongoose.models.Clinic || mongoose.model("Clinic", ClinicSchema);
