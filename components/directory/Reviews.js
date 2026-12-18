import Link from "next/link";
import Stars from "./Stars";
import ReviewForm from "./ReviewForm";
import { listReviews } from "@/lib/directory";
import { formatDate } from "@/lib/format";

// Star average + comments + the review form. The form is only shown to logged-in users who don't own the listing.
export default async function Reviews({ type, item, me, ownerId }) {
  const reviews = await listReviews(type, item.id);
  const canReview = me && String(ownerId) !== me.id;
  return (
    <section className="dr-reviews">
      <div className="dr-rev-head">
        <h2 className="display">Reviews</h2>
        <div className="dr-avg"><b>{item.reviewCount ? item.rating.toFixed(1) : "–"}</b><Stars value={item.rating} showNumber={false} size={18} /><span>{item.reviewCount} review{item.reviewCount === 1 ? "" : "s"}</span></div>
      </div>
      {reviews.length === 0 && <p className="dr-empty-s">No reviews yet. Be the first to share your experience.</p>}
      <div className="dr-rev-list">
        {reviews.map((r) => (
          <div className="dr-rev" key={r.id}>
            <div className="dr-rev-top"><b>{r.author}</b><Stars value={r.rating} showNumber={false} size={13} /><span>{formatDate(r.at)}</span></div>
            {r.comment && <p>{r.comment}</p>}
          </div>
        ))}
      </div>
      {canReview && <ReviewForm type={type} target={item.id} />}
      {!me && <p className="dr-empty-s"><Link href="/login" style={{ color: "var(--teal-dark)", fontWeight: 700 }}>Log in</Link> to write a review.</p>}
    </section>
  );
}
