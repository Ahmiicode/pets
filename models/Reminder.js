import mongoose from "mongoose";

const ReminderSchema = new mongoose.Schema(
  {
    petId: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", required: true, index: true },
    type: { type: String, required: true }, // e.g. "Rabies booster" or "Annual checkup"
    detail: { type: String, default: "" },
    key: { type: String, required: true }, // "vacc:<recordId>" | "checkup" — makes sync idempotent
    dueDate: { type: Date, required: true },
    sent: { type: Boolean, default: false },
  },
  { timestamps: true }
);
ReminderSchema.index({ petId: 1, key: 1 }, { unique: true });

export default mongoose.models.Reminder || mongoose.model("Reminder", ReminderSchema);
