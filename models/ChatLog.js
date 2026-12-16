import mongoose from "mongoose";

const ChatLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true }, // optional: guests can chat
    petId: { type: mongoose.Schema.Types.ObjectId, ref: "Pet" },
    messages: [
      {
        role: { type: String, enum: ["user", "assistant"], required: true },
        content: { type: String, required: true },
        severity: { type: String, enum: ["mild", "moderate", "emergency", null], default: null },
        _id: false,
      },
    ],
    severity: { type: String, enum: ["mild", "moderate", "emergency", null], default: null, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.ChatLog || mongoose.model("ChatLog", ChatLogSchema);
