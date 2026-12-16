import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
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
