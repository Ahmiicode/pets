"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IconChat, IconClose } from "../icons";

// "Message" button + the chat-start modal. Used on Find a Match, vet pages and shop pages.
// contextType: "pet_match" | "vet" | "shop", contextRef: that Pet / VetProfile / ShopProfile id.
export default function MessageButton({ contextType, contextRef, toUserId, name, loggedIn, isOwn, compact = false }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    box.current?.focus();
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  if (isOwn) return null;
  const cls = `ms-btn${compact ? " sm" : ""}`;
  if (!loggedIn) return <Link className={cls} href="/login"><IconChat size={15} sw={2} />Message</Link>;

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return setError("Write a message first.");
    setBusy(true);
    setError("");
    const res = await fetch("/api/conversations/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contextType, contextRef, toUserId, text }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not send your message.");
    router.push(data.redirect);
  }

  return (
    <>
      <button type="button" className={cls} onClick={() => setOpen(true)}><IconChat size={15} sw={2} />Message</button>
      {open && (
        <div className="ms-modal" role="dialog" aria-modal="true" aria-label={`Message ${name}`} onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <form className="ms-sheet" onSubmit={send}>
            <div className="ms-sheet-h"><h3>Message {name}</h3><button type="button" aria-label="Close" onClick={() => setOpen(false)}><IconClose size={18} /></button></div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <textarea ref={box} rows={4} maxLength={1000} placeholder="Write your message…" value={text} onChange={(e) => setText(e.target.value)} />
            <p className="ms-note">Your email and phone number stay private. Chat happens inside PawPoint.</p>
            <button className="ms-send" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
          </form>
        </div>
      )}
    </>
  );
}
