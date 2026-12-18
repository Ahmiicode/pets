import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true, default: "" },
    photoUrl: { type: String, default: "" },
    inStock: { type: Boolean, default: true },
  },
  { _id: true }
);

const ShopProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    shopName: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    photoUrl: { type: String, default: "" },
    licenseDocUrl: { type: String, default: "" },
    products: { type: [ProductSchema], default: [] },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    verified: { type: Boolean, default: false, index: true },
    whatsappNumber: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.ShopProfile || mongoose.model("ShopProfile", ShopProfileSchema);
