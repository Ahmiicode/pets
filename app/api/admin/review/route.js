import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson, clean } from "@/lib/api";
import { isObjectId } from "@/lib/format";
import Clinic from "@/models/Clinic";
import Store from "@/models/Store";
import VaccinationRecord from "@/models/VaccinationRecord";

// POST { type: "clinic" | "store" | "vaccination", id, action: "approve" | "reject", reason? }
export async function POST(req) {
  const { user, error, status } = await apiUser({ admin: true });
  if (error) return fail(error, status);
  const b = await readJson(req);
  if (!b || !isObjectId(b.id)) return fail("Invalid request.");
  const Model = { clinic: Clinic, store: Store, vaccination: VaccinationRecord }[b.type] || null;
  if (!Model) return fail("Unknown item type.");
  if (!["approve", "reject"].includes(b.action)) return fail("Unknown action.");

  const reason = clean(b.reason, 300);
  if (b.action === "reject" && !reason) return fail("Please give a reason for rejecting.");

  await connectDB();
  const doc = await Model.findOneAndUpdate(
    { _id: b.id, status: "pending" }, // only pending items can be reviewed
    {
      status: b.action === "approve" ? "verified" : "rejected",
      rejectionReason: b.action === "reject" ? reason : "",
      reviewedAt: new Date(),
      reviewedBy: user.id,
    },
    { new: true }
  );
  if (!doc) return fail("That item was already reviewed or no longer exists.", 409);
  return ok({ status: doc.status });
}
