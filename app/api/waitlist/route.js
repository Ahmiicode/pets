import { connectDB } from "@/lib/db";
import { ok, fail, readJson, clean, validEmail } from "@/lib/api";
import Waitlist from "@/models/Waitlist";

export async function POST(req) {
  const b = await readJson(req);
  const email = clean(b?.email, 120).toLowerCase();
  if (!validEmail(email)) return fail("Please enter a valid email address.");
  await connectDB();
  await Waitlist.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  return ok({ message: "You're on the list. We'll let you know when PawPoint launches near you." });
}
