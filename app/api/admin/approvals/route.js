import { apiUser } from "@/lib/auth";
import { ok, fail, readJson } from "@/lib/api";
import { getOrigin } from "@/lib/origin";
import { decideAccount, decidePet } from "@/lib/directory";

// POST { type: "vet" | "shop" | "pet", id, action: "approve" | "reject", reason? }
//   vet / shop: id is the account's User _id.   pet: id is the Pet _id (a "Find a Match" listing).
// Any state can move to any other (e.g. revoke an approval, or approve something previously rejected).
export async function POST(req) {
  const { error, status } = await apiUser({ admin: true });
  if (error) return fail(error, status);
  const b = await readJson(req);
  if (!b || !["approve", "reject"].includes(b.action)) return fail("Invalid request.");
  let r;
  if (b.type === "pet") r = await decidePet({ petId: b.id, action: b.action, reason: b.reason });
  else if (b.type === "vet" || b.type === "shop") r = await decideAccount({ type: b.type, userId: b.id, action: b.action, reason: b.reason, origin: await getOrigin() });
  else return fail("Unknown item type.");
  return r.error ? fail(r.error, r.status) : ok({ status: r.status });
}
