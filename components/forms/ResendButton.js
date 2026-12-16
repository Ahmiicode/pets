"use client";
import { useEffect, useState } from "react";

// "Resend verification email" with a 60s cooldown matching the server.
export default function ResendButton({ email, startCooldown = false }) {
  const [wait, setWait] = useState(startCooldown ? 60 : 0);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function resend() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/auth/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await res.json();
      setMsg({ ok: res.ok, text: res.ok ? "Email sent. Check your inbox (and spam folder)." : data.error });
      if (res.ok || res.status === 429) setWait(60);
    } catch {
      setMsg({ ok: false, text: "Network error. Please try again." });
    }
    setBusy(false);
  }

  return (
    <div>
      <button type="button" className="resend-btn" onClick={resend} disabled={busy || wait > 0}>
        {busy ? "Sending…" : wait > 0 ? `Resend email in ${wait}s` : "Resend verification email"}
      </button>
      {msg && <div className={msg.ok ? "form-ok" : "form-error"} style={{ marginTop: 14 }}>{msg.text}</div>}
    </div>
  );
}
