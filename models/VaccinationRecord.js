import mongoose from "mongoose";

const VaccinationRecordSchema = new mongoose.Schema(
  {
    petId: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", required: true, index: true },
    vaccineName: { type: String, required: true, trim: true },
    dateGiven: { type: Date, required: true },
    nextDueDate: { type: Date },
    certificateUrl: { type: String, default: "" },
    status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending", index: true },
    rejectionReason: { type: String, default: "" },
    reviewedAt: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.VaccinationRecord || mongoose.model("VaccinationRecord", VaccinationRecordSchema);
