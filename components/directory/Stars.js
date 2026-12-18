import { IconStar } from "../icons";

// Five coral stars (filled / outline) with the average and review count.
export default function Stars({ value = 0, count, size = 15, showNumber = true }) {
  const full = Math.round(value);
  return (
    <span className="dr-stars" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <IconStar key={i} size={size} sw={1.8} filled={i <= full} />)}
      {showNumber && (
        <span className="dr-rate">{count === 0 ? "No reviews yet" : <>{value.toFixed(1)}{count != null && <span> ({count})</span>}</>}</span>
      )}
    </span>
  );
}
