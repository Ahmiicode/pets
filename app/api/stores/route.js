import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson, clean, safeUrl } from "@/lib/api";
import { STORE_TYPES } from "@/lib/storeMeta";
import Store from "@/models/Store";

// Logged-in users register a store -> "pending" until an admin approves. Admins may publish directly.
export async function POST(req) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const name = clean(b.name, 120);
  if (!name) return fail("Store name is required.");
  await connectDB();
  const publish = user.role === "admin" && b.status === "verified";
  const store = await Store.create({
    name,
    category: STORE_TYPES[b.category] ? b.category : "store",
    description: clean(b.description, 600),
    address: clean(b.address, 200),
    phone: clean(b.phone, 40),
    logoUrl: safeUrl(b.logoUrl),
    ownerId: user.id,
    status: publish ? "verified" : "pending",
    ...(publish ? { reviewedAt: new Date(), reviewedBy: user.id } : {}),
  });
  return ok({ store, redirect: user.role === "admin" ? "/admin/stores" : "/stores/manage" }, 201);
}
