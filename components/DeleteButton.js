"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

// Generic confirm-then-DELETE button. `url` is the API endpoint; refreshes the page (or goes to `redirect`).
export default function DeleteButton({ url, confirmText = "Delete this? This can't be undone.", label = "Delete", className = "btn-delete", redirect }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={className}
      disabled={busy}
      onClick={async () => {
        if (!confirm(confirmText)) return;
        setBusy(true);
        const res = await fetch(url, { method: "DELETE" });
        setBusy(false);
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          return alert(d.error || "Could not delete. Please try again.");
        }
        if (redirect) router.push(redirect);
        router.refresh();
      }}
    >
      {busy ? "Deleting…" : label}
    </button>
  );
}
