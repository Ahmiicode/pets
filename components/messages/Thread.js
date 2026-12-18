"use client";
import { useEffect, useRef, useState } from "react";
import { IconSend } from "../icons";

const clock = (d) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const day = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// Message list + composer. Polls for new messages every 4 seconds while the tab is visible.
export default function Thread({ id, initial }) {
  const [msgs, setMsgs] = useState(initial);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const last = useRef(initial.at(-1)?.at || "");
  const end = useRef(null);

  const merge = (incoming) => setMsgs((cur) => {
    const seen = new Set(cur.map((m) => m.id));
    const fresh = incoming.filter((m) => !seen.has(m.id));
    return fresh.length ? [...cur, ...fresh] : cur;
  });
  useEffect(() => { last.current = msgs.at(-1)?.at || last.current; end.current?.scrollIntoView({ block: "end" }); }, [msgs]);

  useEffect(() => {
    const poll = () => {
      if (document.visibilityState !== "visible") return;
      const q = last.current ? `?after=${encodeURIComponent(last.current)}` : "";
      fetch(`/api/conversations/${id}${q}`, { cache: "no-store" }).then((r) => r.ok && r.json()).then((d) => d?.messages?.length && merge(d.messages)).catch(() => {});
    };
    const t = setInterval(poll, 4000);
    window.addEventListener("focus", poll);
    return () => { clearInterval(t); window.removeEventListener("focus", poll); };
  }, [id]);

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/conversations/${id}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: body }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not send.");
    setText("");
    merge([data.message]);
  }

  return (
    <div className="ms-thread">
      <div className="ms-msgs" aria-live="polite">
        {msgs.map((m, i) => {
          const head = i === 0 || day(m.at) !== day(msgs[i - 1].at) ? day(m.at) : null;
          return (
            <div key={m.id}>
              {head && <div className="ms-day">{head}</div>}
              <div className={`ms-msg${m.mine ? " mine" : ""}`}><p>{m.text}</p><time>{clock(m.at)}</time></div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <form className="ms-compose" onSubmit={send}>
        {error && <div className="ms-err" role="alert">{error}</div>}
        <textarea rows={1} maxLength={1000} placeholder="Write a message…" value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(e); } }} aria-label="Message" />
        <button type="submit" disabled={busy || !text.trim()} aria-label="Send"><IconSend size={18} sw={2} /></button>
      </form>
    </div>
  );
}
