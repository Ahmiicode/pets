import { connectDB } from "./db.js";
import { isObjectId } from "./format.js";
import Store from "../models/Store.js";
import Product from "../models/Product.js";

/** A store the user may change: admins any, owners their own. Returns the doc or null. */
export async function manageableStore(id, user) {
  if (!isObjectId(id)) return null;
  await connectDB();
  const s = await Store.findById(id);
  if (!s) return null;
  if (user.role === "admin" || String(s.ownerId) === user.id) return s;
  return null;
}

/** Public feed: newest products from verified stores (optionally filtered), with their store attached. */
export async function feed({ category, q, storeId, limit = 60 } = {}) {
  await connectDB();
  const stores = await Store.find({ status: "verified", ...(storeId ? { _id: storeId } : {}) }).select("name logoUrl category").lean();
  if (!stores.length) return { products: [], stores: [] };
  const byId = new Map(stores.map((s) => [String(s._id), s]));
  const filter = { storeId: { $in: stores.map((s) => s._id) } };
  if (category) filter.category = category;
  if (q) filter.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const list = await Product.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
  return {
    stores,
    products: list.map((p) => ({ ...p, id: String(p._id), store: byId.get(String(p.storeId)) })),
  };
}
