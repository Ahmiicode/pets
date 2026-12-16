import { apiUser } from "@/lib/auth";
import { ok, fail } from "@/lib/api";
import { cloudinaryConfigured, uploadBuffer } from "@/lib/cloudinary";

export const runtime = "nodejs";

const LIMITS = { pet: 5, clinic: 5, store: 5, product: 5, certificate: 10 }; // MB
const IMAGE = ["image/jpeg", "image/png", "image/webp"];

// multipart: file + kind ("pet" | "certificate" | "clinic" | "store" | "product")
export async function POST(req) {
  const { error, status } = await apiUser();
  if (error) return fail(error, status);
  if (!cloudinaryConfigured()) return fail("Uploads aren't configured yet (missing Cloudinary keys).", 503);

  let form;
  try {
    form = await req.formData();
  } catch {
    return fail("Invalid upload.");
  }
  const file = form.get("file");
  const kind = LIMITS[form.get("kind")] ? form.get("kind") : "pet";
  if (!file || typeof file === "string") return fail("No file received.");

  const allowed = kind === "certificate" ? [...IMAGE, "application/pdf"] : IMAGE;
  if (!allowed.includes(file.type)) return fail(kind === "certificate" ? "Upload a JPG, PNG, WebP or PDF." : "Upload a JPG, PNG or WebP image.");
  if (file.size > LIMITS[kind] * 1024 * 1024) return fail(`File is too large (max ${LIMITS[kind]}MB).`);

  try {
    const buf = Buffer.from(await file.arrayBuffer());
    const res = await uploadBuffer(buf, { folder: `pawpoint/${kind}` });
    return ok({ url: res.secure_url });
  } catch (e) {
    console.error("Cloudinary upload failed:", e?.message || e);
    return fail("Upload failed. Please try again.", 502);
  }
}
