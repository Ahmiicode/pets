import { NextResponse } from "next/server";

export const ok = (data = {}, status = 200) => NextResponse.json(data, { status });
export const fail = (error, status = 400) => NextResponse.json({ error }, { status });

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export const clean = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

/** Only allow our own Cloudinary URLs (or empty) for stored file links. */
export function safeUrl(v) {
  if (!v) return "";
  try {
    const u = new URL(v);
    return u.protocol === "https:" && u.hostname === "res.cloudinary.com" ? u.toString() : "";
  } catch {
    return "";
  }
}
