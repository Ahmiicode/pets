import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ["vet", "shop"], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true }, // VetProfile or ShopProfile _id
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);
ReviewSchema.index({ targetType: 1, target: 1, createdAt: -1 });
ReviewSchema.index({ targetType: 1, target: 1, author: 1 }, { unique: true }); // one review per person per listing

export default mongoose.models.Review || mongoose.model("Review", ReviewSchema);
