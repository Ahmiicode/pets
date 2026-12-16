import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson, clean, safeUrl } from "@/lib/api";
import { PRODUCT_CATEGORIES } from "@/lib/storeMeta";
import { isObjectId } from "@/lib/format";
import { manageableStore } from "@/lib/stores";
import Product from "@/models/Product";

export async function DELETE(_req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const id = (await params).id;
  if (!isObjectId(id)) return fail("Product not found.", 404);
  await connectDB();
  const p = await Product.findById(id);
  if (!p || !(await manageableStore(String(p.storeId), user))) return fail("Product not found.", 404);
  await p.deleteOne();
  return ok({});
}

// Edit a product (admin, or the owner of its store). Keeps the old photo unless a new one is sent.
export async function PUT(req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const id = (await params).id;
  if (!isObjectId(id)) return fail("Product not found.", 404);
  await connectDB();
  const p = await Product.findById(id);
  if (!p || !(await manageableStore(String(p.storeId), user))) return fail("Product not found.", 404);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const name = clean(b.name, 120);
  const price = Number(b.price);
  if (!name) return fail("Product name is required.");
  if (!Number.isFinite(price) || price < 0 || price > 10_000_000) return fail("Enter a valid price.");
  p.set({
    name,
    price,
    description: clean(b.description, 500),
    category: PRODUCT_CATEGORIES[b.category] ? b.category : p.category,
    inStock: b.inStock !== false,
    ...(b.imageUrl ? { imageUrl: safeUrl(b.imageUrl) || p.imageUrl } : {}),
  });
  await p.save();
  return ok({ product: p });
}
