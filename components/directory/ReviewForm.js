"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconStar } from "../icons";

export default function ReviewForm({ type, target }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!rating) return setError("Choose a star rating first.");
    setBusy(true);
    setError("");
    const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ targetType: type, target, rating, comment }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save your review.");
    setDone(true);
    router.refresh();
  }

  if (done) return <div className="form-ok">Thanks — your review is posted.</div>;
  return (
    <form className="dr-review-form" onSubmit={submit}>
      <h3>Write a review</h3>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="dr-pick" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button type="button" key={i} aria-label={`${i} star${i > 1 ? "s" : ""}`} onMouseEnter={() => setHover(i)} onClick={() => setRating(i)}>
            <IconStar size={26} sw={1.8} filled={i <= (hover || rating)} />
          </button>
        ))}
      </div>
      <textarea rows={3} maxLength={800} placeholder="Share your experience (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="dr-submit" type="submit" disabled={busy}>{busy ? "Posting…" : "Post review"}</button>
    </form>
  );
}
