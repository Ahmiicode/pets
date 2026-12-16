import { connectDB } from "@/lib/db";
import { getOrigin } from "@/lib/origin";
import { issueVerification, RESEND_COOLDOWN_MS } from "@/lib/verification";
import { ok, fail, readJson, clean, validEmail } from "@/lib/api";
import User from "@/models/User";

// Always answers the same way for unknown / already-verified emails so it can't be used to probe accounts.
export async function POST(req) {
  const b = await readJson(req);
  const email = clean(b?.email, 120).toLowerCase();
  if (!validEmail(email)) return fail("Enter a valid email address.");

  await connectDB();
  const user = await User.findOne({ email });
  if (user && !user.emailVerified) {
    if (user.verifySentAt && Date.now() - user.verifySentAt.getTime() < RESEND_COOLDOWN_MS) {
      return fail("Please wait a minute before requesting another email.", 429);
    }
    try {
      await issueVerification(user, await getOrigin());
    } catch (e) {
      console.error("Verification email failed:", e?.message || e);
      return fail("We couldn't send the email right now. Please try again shortly.", 502);
    }
  }
  return ok({ message: "If that account needs verifying, a new link is on its way." });
}
