import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    // Always two User ids: whoever started the chat, and the owner of the pet / vet profile / shop profile.
    participants: { type: [mongoose.Schema.Types.ObjectId], ref: "User", validate: (v) => v.length === 2, index: true },
    contextType: { type: String, enum: ["pet_match", "vet", "shop"], required: true },
    contextRef: { type: mongoose.Schema.Types.ObjectId }, // a Pet, VetProfile or ShopProfile, depending on contextType
    // One conversation per pair of people per subject (also stops a double-click creating two).
    pairKey: { type: String, required: true, unique: true },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date, default: Date.now, index: true },
    unreadCount: { type: Map, of: Number, default: {} }, // userId -> unread messages for that user
  },
  { timestamps: true }
);

export default mongoose.models.Conversation || mongoose.model("Conversation", ConversationSchema);
