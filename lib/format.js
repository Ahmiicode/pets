export function timeAgo(date, now = new Date()) {
  const s = Math.max(0, Math.floor((now - new Date(date)) / 1000));
  if (s < 60) return "Just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? "" : "s"} ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 30) return `${d} days ago`;
  return formatDate(date);
}

/** "Today" / "Yesterday" / "N days ago" style used on admin lists. */
export function joinedLabel(date) {
  const s = timeAgo(date);
  const d = Math.floor((new Date() - new Date(date)) / 86400000);
  return d < 1 ? "Today" : s;
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** "In 12 days", "In 5 weeks", "Today", "3 days overdue" */
export function dueLabel(date, now = new Date()) {
  const days = Math.ceil((new Date(date) - now) / 86400000);
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`;
  if (days === 0) return "Today";
  if (days < 14) return `In ${days} day${days === 1 ? "" : "s"}`;
  if (days < 60) return `In ${Math.round(days / 7)} weeks`;
  return `In ${Math.round(days / 30)} months`;
}

export const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "?";

export const isObjectId = (s) => typeof s === "string" && /^[a-f\d]{24}$/i.test(s);
