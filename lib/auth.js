import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { connectDB } from "./db.js";
import User from "../models/User.js";
import { homeFor } from "./roles.js";

const COOKIE = "pp_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error("JWT_SECRET is missing or too short (use 32+ random characters).");
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw, hash) => bcrypt.compare(pw, hash);

export async function createSession(user) {
  const token = await new SignJWT({ role: user.role, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user._id))
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

/** Cheap check from the signed cookie only (no DB). Returns { id, role, name } or null. */
export async function getSession() {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret());
    return { id: payload.sub, role: payload.role, name: payload.name };
  } catch {
    return null;
  }
}

/** Loads the user from the DB (authoritative role). Returns a plain object or null. */
export async function getCurrentUser() {
  const s = await getSession();
  if (!s) return null;
  await connectDB();
  const u = await User.findById(s.id).select("name email role approvalStatus rejectionReason createdAt").lean();
  if (!u) return null;
  return { id: String(u._id), name: u.name, email: u.email, role: u.role, approvalStatus: u.approvalStatus || "approved", rejectionReason: u.rejectionReason || "" };
}

export async function requireUser() {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  return u;
}

/** Pet pages: vets and shops are sent to their own page instead. */
export async function requireOwner() {
  const u = await requireUser();
  if (u.role !== "pet_owner" && u.role !== "admin") redirect(homeFor(u.role));
  return u;
}

export async function requireAdmin() {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  if (u.role !== "admin") redirect(homeFor(u.role));
  return u;
}

/** For route handlers: returns user or null (callers answer 401/403 themselves). */
export async function apiUser({ admin = false } = {}) {
  const u = await getCurrentUser();
  if (!u) return { error: "Please log in first.", status: 401 };
  if (admin && u.role !== "admin") return { error: "Admins only.", status: 403 };
  return { user: u };
}
