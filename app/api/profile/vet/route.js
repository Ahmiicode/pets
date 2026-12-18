import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson } from "@/lib/api";
import { parseVetInput, syncVetClinic } from "@/lib/directory";
import User from "@/models/User";
import VetProfile from "@/models/VetProfile";

// Creates or updates the signed-in vet's own clinic profile.
//  - first submission, or re-submission after a rejection  -> account goes (back) to "pending", profile hidden
//  - edit of an approved profile that swaps a licence/registration document -> back to "pending", hidden again
//  - any other edit of an approved profile stays approved
export async function POST(req) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  if (user.role !== "vet") return fail("Only vet accounts can submit a clinic profile.", 403);
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const { fields, error: bad } = parseVetInput(b);
  if (bad) return fail(bad);

  await connectDB();
  let profile = await VetProfile.findOne({ user: user.id });
  let pending = true;
  if (profile) {
    const docsChanged = profile.licenseDocUrl !== fields.licenseDocUrl || profile.registrationDocUrl !== fields.registrationDocUrl;
    pending = user.approvalStatus !== "approved" || docsChanged;
    profile.set({ ...fields, verified: pending ? false : profile.verified });
  } else {
    profile = new VetProfile({ ...fields, user: user.id, verified: false });
  }
  await profile.save();
  if (pending) await User.updateOne({ _id: user.id }, { approvalStatus: "pending", rejectionReason: "" });
  await syncVetClinic(profile);
  return ok({ status: pending ? "pending" : "approved" }, 201);
}
