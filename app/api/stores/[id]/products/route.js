import { apiUser } from "@/lib/auth";
import { ok, fail, readJson, clean, safeUrl } from "@/lib/api";
import { manageableStore } from "@/lib/stores";
import { PRODUCT_CATEGORIES } from "@/lib/storeMeta";
import Product from "@/models/Product";

export async function POST(req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const store = await manageableStore((await params).id, user);
  if (!store) return fail("Store not found.", 404);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const name = clean(b.name, 120);
  const price = Number(b.price);
  if (!name) return fail("Product name is required.");
  if (!Number.isFinite(price) || price < 0 || price > 10_000_000) return fail("Enter a valid price.");
  const product = await Product.create({
    storeId: store._id,
    name,
    price,
    description: clean(b.description, 500),
    category: PRODUCT_CATEGORIES[b.category] ? b.category : "other",
    imageUrl: safeUrl(b.imageUrl),
    inStock: b.inStock !== false,
  });
  return ok({ product }, 201);
}
