"use client";
import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await res.json();
      setMsg({ ok: res.ok, text: res.ok ? data.message : data.error });
      if (res.ok) setEmail("");
    } catch {
      setMsg({ ok: false, text: "Something went wrong. Please try again." });
    }
    setBusy(false);
  }

  return (
    <>
      <form className="sub-row" onSubmit={submit}>
        <input type="email" required placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
        <button disabled={busy}>{busy ? "Sending…" : "Notify me"}</button>
      </form>
      {msg && <div className="sub-msg" style={{ color: msg.ok ? "var(--teal-dark)" : "#C0493A" }}>{msg.text}</div>}
    </>
  );
}
