import { connectDB } from "@/lib/db";
import { ok, fail, readJson } from "@/lib/api";
import { hashToken } from "@/lib/verification";
import User from "@/models/User";

// POST { token } — called by /verify-email once the page loads (a POST, so mail scanners that
// merely prefetch the link can't consume the token).
export async function POST(req) {
  const b = await readJson(req);
  const token = typeof b?.token === "string" ? b.token : "";
  if (!/^[a-f0-9]{64}$/.test(token)) return fail("This verification link is invalid.");

  await connectDB();
  const user = await User.findOneAndUpdate(
    { verifyTokenHash: hashToken(token), verifyExpires: { $gt: new Date() } },
    { $set: { emailVerified: true }, $unset: { verifyTokenHash: "", verifyExpires: "", verifySentAt: "" } },
    { new: true }
  );
  if (!user) return fail("This link has expired or was already used. Log in to request a new one.", 400);
  return ok({ redirect: "/login?verified=1" });
}
