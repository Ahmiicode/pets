import { connectDB } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { getOrigin } from "@/lib/origin";
import { issueVerification } from "@/lib/verification";
import { ok, fail, readJson, clean, validEmail } from "@/lib/api";
import User from "@/models/User";

export async function POST(req) {
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const firstName = clean(b.firstName, 60);
  const lastName = clean(b.lastName, 60);
  const email = clean(b.email, 120).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  // Admins are never created here. Vet and shop accounts start "pending" until an admin approves their profile.
  const role = ["pet_owner", "vet", "shop"].includes(b.role) ? b.role : "pet_owner";

  if (!firstName) return fail("Please enter your first name.");
  if (!validEmail(email)) return fail("Please enter a valid email address.");
  if (password.length < 8) return fail("Password must be at least 8 characters.");
  if (password.length > 128) return fail("Password is too long.");
  if (!b.terms) return fail("Please accept the Terms and Privacy Policy to continue.");

  await connectDB();
  const existing = await User.findOne({ email }).select("emailVerified");
  if (existing) {
    return fail(existing.emailVerified
      ? "An account with this email already exists. Try logging in."
      : "This email is already registered but not verified yet. Check your inbox, or resend the link below.", 409);
  }

  const user = await User.create({
    name: `${firstName} ${lastName}`.trim(),
    email,
    passwordHash: await hashPassword(password),
    role,
    approvalStatus: role === "pet_owner" ? "approved" : "pending",
    emailVerified: false,
  });

  // No session yet: the account only becomes usable after the email is verified.
  try {
    await issueVerification(user, await getOrigin());
  } catch (e) {
    console.error("Verification email failed:", e?.message || e);
    return ok({ redirect: `/check-email?email=${encodeURIComponent(email)}&sent=0` }, 201);
  }
  return ok({ redirect: `/check-email?email=${encodeURIComponent(email)}` }, 201);
}
