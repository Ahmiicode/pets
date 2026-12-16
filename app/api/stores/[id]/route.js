import { apiUser } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { manageableStore } from "@/lib/stores";
import Product from "@/models/Product";

// Delete a store and all its products (admin, or the store's owner).
export async function DELETE(_req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const store = await manageableStore((await params).id, user);
  if (!store) return fail("Store not found.", 404);
  await Product.deleteMany({ storeId: store._id });
  await store.deleteOne();
  return ok({});
}
