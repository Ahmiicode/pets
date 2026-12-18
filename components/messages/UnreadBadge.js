"use client";
import { useEffect, useState } from "react";

// Number of unread messages for the signed-in user; refreshes every 30s and when the tab regains focus.
export default function UnreadBadge({ initial = 0 }) {
  const [n, setN] = useState(initial);
  useEffect(() => {
    let alive = true;
    const load = () => fetch("/api/conversations/unread", { cache: "no-store" }).then((r) => r.json()).then((d) => alive && setN(d.count || 0)).catch(() => {});
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 30000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => { alive = false; clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, []);
  if (!n) return null;
  return <span className="ms-unread" aria-label={`${n} unread messages`}>{n > 9 ? "9+" : n}</span>;
}
