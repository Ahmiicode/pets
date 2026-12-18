import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);
MessageSchema.index({ conversation: 1, createdAt: 1 });
MessageSchema.index({ sender: 1, createdAt: -1 }); // for the send-rate limit

export default mongoose.models.Message || mongoose.model("Message", MessageSchema);
