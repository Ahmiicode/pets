import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { isObjectId } from "@/lib/format";
import Clinic from "@/models/Clinic";

// Delete a clinic: admins any clinic, owners only the ones they submitted.
export async function DELETE(_req, { params }) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const id = (await params).id;
  if (!isObjectId(id)) return fail("Clinic not found.", 404);
  await connectDB();
  const c = await Clinic.findById(id);
  if (!c || (user.role !== "admin" && String(c.submittedBy) !== user.id)) return fail("Clinic not found.", 404);
  await c.deleteOne();
  return ok({});
}
