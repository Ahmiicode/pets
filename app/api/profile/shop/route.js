import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson } from "@/lib/api";
import { parseShopInput } from "@/lib/directory";
import User from "@/models/User";
import ShopProfile from "@/models/ShopProfile";

// Creates or updates the signed-in shop's own profile (including its product list).
// Same approval rules as the vet profile: only a licence change on an approved shop sends it back for review.
export async function POST(req) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  if (user.role !== "shop") return fail("Only shop accounts can submit a shop profile.", 403);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const { fields, error: bad } = parseShopInput(b);
  if (bad) return fail(bad);

  await connectDB();
  let profile = await ShopProfile.findOne({ user: user.id });
  let pending = true;
  if (profile) {
    pending = user.approvalStatus !== "approved" || profile.licenseDocUrl !== fields.licenseDocUrl;
    profile.set({ ...fields, verified: pending ? false : profile.verified });
  } else {
    profile = new ShopProfile({ ...fields, user: user.id, verified: false });
  }
  await profile.save();
  if (pending) await User.updateOne({ _id: user.id }, { approvalStatus: "pending", rejectionReason: "" });
  return ok({ status: pending ? "pending" : "approved" }, 201);
}
