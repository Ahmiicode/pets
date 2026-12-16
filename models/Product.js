import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, enum: ["food", "toys", "health", "grooming", "accessories", "other"], default: "other" },
    imageUrl: { type: String, default: "" },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true }
);
ProductSchema.index({ createdAt: -1 });

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
