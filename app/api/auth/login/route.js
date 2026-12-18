import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { ok, fail, readJson, clean } from "@/lib/api";
import { homeFor } from "@/lib/roles";
import User from "@/models/User";

export async function POST(req) {
  const b = await readJson(req);
  if (!b) return fail("Invalid request.");
  const email = clean(b.email, 120).toLowerCase();
  const password = typeof b.password === "string" ? b.password : "";
  if (!email || !password) return fail("Enter your email and password.");

  await connectDB();
  const user = await User.findOne({ email });
  // Same message for unknown email and wrong password (no account enumeration).
  if (!user || !(await verifyPassword(password, user.passwordHash))) return fail("Incorrect email or password.", 401);

  // Password was right, so it's safe to say why login is blocked.
  if (!user.emailVerified) {
    return NextResponse.json(
      { error: "Please verify your email first. We sent a confirmation link to your inbox.", code: "unverified", email },
      { status: 403 }
    );
  }

  await createSession(user);
  return ok({ redirect: homeFor(user.role) });
}
