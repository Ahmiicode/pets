import { headers } from "next/headers";

const isLocal = (u) => /^https?:\/\/(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(u);

/**
 * Public base URL used in verification emails and QR codes.
 * Uses NEXT_PUBLIC_APP_URL when it's a real public address; a localhost value is ignored
 * on a live site, so a copied .env can never put "localhost" into an email.
 */
export async function getOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || (/^(localhost|127\.)/.test(host) ? "http" : "https");
  const fromRequest = `${proto}://${host}`;

  const env = (process.env.NEXT_PUBLIC_APP_URL || "").trim().replace(/\/$/, "");
  if (env && (!isLocal(env) || isLocal(fromRequest))) return env;
  return fromRequest;
}
