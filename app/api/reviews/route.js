import { connectDB } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { ok, fail, readJson, clean } from "@/lib/api";
import { getPublic, recalcRating } from "@/lib/directory";
import { isObjectId } from "@/lib/format";
import Review from "@/models/Review";
import VetProfile from "@/models/VetProfile";
import ShopProfile from "@/models/ShopProfile";

// POST { targetType: "vet" | "shop", target, rating: 1-5, comment? }
// Logged-in users only, never on their own profile, only on approved listings. One review per person (re-posting updates it).
export async function POST(req) {
  const { user, error, status } = await apiUser();
  if (error) return fail(error, status);
  const b = await readJson(req);
  if (!b || !["vet", "shop"].includes(b.targetType) || !isObjectId(b.target)) return fail("Invalid request.");
  const rating = Math.round(Number(b.rating));
  if (!(rating >= 1 && rating <= 5)) return fail("Choose a star rating from 1 to 5.");

  await connectDB();
  if (!(await getPublic(b.targetType, b.target))) return fail("Listing not found.", 404);
  const Profile = b.targetType === "vet" ? VetProfile : ShopProfile;
  const profile = await Profile.findById(b.target).select("user").lean();
  if (String(profile.user) === user.id) return fail("You can't review your own listing.", 403);

  await Review.findOneAndUpdate(
    { targetType: b.targetType, target: b.target, author: user.id },
    { rating, comment: clean(b.comment, 800) },
    { upsert: true, setDefaultsOnInsert: true }
  );
  await recalcRating(b.targetType, profile._id);
  return ok({});
}
