import crypto from "node:crypto";
import { sendVerificationEmail } from "./mail.js";

const TTL_MS = 24 * 60 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const hashToken = (t) => crypto.createHash("sha256").update(t).digest("hex");

/** Creates a fresh token on the user doc (saves it) and emails the link. */
export async function issueVerification(user, origin) {
  const token = crypto.randomBytes(32).toString("hex");
  user.verifyTokenHash = hashToken(token);
  user.verifyExpires = new Date(Date.now() + TTL_MS);
  user.verifySentAt = new Date();
  await user.save();
  const link = `${origin}/verify-email?token=${token}`;
  await sendVerificationEmail({ to: user.email, name: user.name, link });
}
