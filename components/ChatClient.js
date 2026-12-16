"use client";
import { useEffect, useRef, useState } from "react";
import { IconAlert, IconSend, IconPhone, IconNavigate } from "./icons";

export const DISCLAIMER =
  "I'm an AI assistant for general guidance only — not a substitute for veterinary care. In a life-threatening emergency, go to the nearest open clinic immediately.";

const GREETING = "Hi, I'm PawPoint's first-aid assistant. Tell me what's going on with your pet — for example “my dog ate chocolate” or “my cat is limping” — and I'll ask a few quick questions.";
const SEV_LABEL = { mild: "Mild", moderate: "Moderate", emergency: "Emergency" };

// Split a reply into intro text + numbered first-aid steps ("- step" or "1. step" lines).
function parseReply(text) {
  const intro = [];
  const steps = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)$/);
    if (m) steps.push(m[1]);
    else if (line.trim()) intro.push(line.trim());
  }
  return { intro, steps };
}

function ClinicCard({ clinic, urgent }) {
  return (
    <div className={`clinic-card${urgent ? " urgent" : ""}`}>
      <div className="cc-k">{urgent ? "Nearest open clinic — go now" : "Nearest open clinic"}</div>
      <div className="cc-n">{clinic.name}</div>
      <div className="cc-m">{clinic.address}{clinic.distance ? ` · ${clinic.distance} away` : ""} · {clinic.openLabel}</div>
      <div className="cc-actions">
        {clinic.phone && <a className={`cc-btn ${urgent ? "go" : "primary"}`} href={`tel:${clinic.phone}`}><IconPhone size={14} />{urgent ? "Call now" : "Call"}</a>}
        <a className="cc-btn" href={`https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}`} target="_blank" rel="noreferrer"><IconNavigate size={14} />Get directions</a>
      </div>
    </div>
  );
}

function BotMessage({ m }) {
  const { intro, steps } = parseReply(m.content);
  const sev = m.severity;
  const showClinic = m.needsClinic && m.clinic;
  const urgent = sev === "emergency";
  const noClinic = m.needsClinic && !m.clinic;
  return (
    <div className={`bubble bot${sev ? " rich" : ""}`}>
      {urgent && showClinic && <ClinicCard clinic={m.clinic} urgent />}
      {sev && <div className={`sevbadge ${sev}`}>{sev === "emergency" && <IconAlert size={13} sw={2.4} />}{SEV_LABEL[sev]}</div>}
      {intro.map((p, i) => <p key={i}>{p}</p>)}
      {steps.length > 0 && <ol className="steps-list">{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>}
      {!urgent && showClinic && <div style={{ marginTop: 12 }}><ClinicCard clinic={m.clinic} /></div>}
      {urgent && showClinic && (
        <div style={{ marginTop: 12 }}>
          <a className="cc-btn go" href={m.clinic.phone ? `tel:${m.clinic.phone}` : `https://www.google.com/maps/dir/?api=1&destination=${m.clinic.lat},${m.clinic.lng}`}>Go now — {m.clinic.name}</a>
        </div>
      )}
      {noClinic && <p style={{ marginTop: 10, fontWeight: 600, color: urgent ? "#C0493A" : "var(--sub)" }}>No open clinic is listed yet — please go to the nearest vet or emergency animal hospital now.</p>}
    </div>
  );
}

export default function ChatClient({ pets = [], initialPetId = "", embedded = false }) {
  const [messages, setMessages] = useState([{ role: "assistant", content: GREETING, greeting: true }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [petId, setPetId] = useState(initialPetId);
  const [pos, setPos] = useState(null);
  const [locMsg, setLocMsg] = useState("");
  const chatLogId = useRef(null);
  const end = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);

  function share() {
    if (!navigator.geolocation) return setLocMsg("Location isn't supported here.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setPos({ lat: coords.latitude, lng: coords.longitude }); setLocMsg("Location shared — distances will be accurate."); },
      () => setLocMsg("Location blocked — I'll show clinics without distance.")
    );
  }

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.filter((m) => !m.greeting).map(({ role, content }) => ({ role, content })), // static greeting isn't sent (saves tokens)
          petId: petId || undefined,
          chatLogId: chatLogId.current || undefined,
          lat: pos?.lat, lng: pos?.lng,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      chatLogId.current = data.chatLogId;
      setMessages([...next, { role: "assistant", content: data.reply, severity: data.severity, needsClinic: data.needsClinic, clinic: data.clinic }]);
    } catch {
      setMessages([...next, { role: "assistant", content: "Sorry, I couldn't reach the assistant just now. If this is an emergency, go to the nearest open vet clinic immediately." }]);
    }
    setBusy(false);
  }

  return (
    <div className="chat-card">
      <div className="chat-head" style={embedded && pets.length === 0 ? { display: "none" } : undefined}>
        {embedded ? <div className="sub">First-aid guidance, 24/7</div> : (
          <div>
            <h1 className="display">AI first-aid chat</h1>
            <div className="sub">Triage and first-aid guidance, 24/7</div>
          </div>
        )}
        {pets.length > 0 && (
          <select value={petId} onChange={(e) => setPetId(e.target.value)} aria-label="Which pet is this about?">
            <option value="">Which pet? (optional)</option>
            {pets.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.species}</option>)}
          </select>
        )}
      </div>

      {/* Always pinned, never scrolls away */}
      <div className="disclaimer" role="note">
        <IconAlert size={15} sw={2.2} />
        <div>{DISCLAIMER}{!pos && <button className="loc-btn" onClick={share}>Share my location for nearest clinic</button>}{locMsg && <span style={{ marginLeft: 6, fontWeight: 500 }}>{locMsg}</span>}</div>
      </div>

      <div className="msgs" aria-live="polite">
        {messages.map((m, i) => m.role === "user"
          ? <div key={i} className="bubble user">{m.content}</div>
          : <BotMessage key={i} m={m} />)}
        {busy && <div className="bubble bot"><span className="typing"><i></i><i></i><i></i></span></div>}
        <div ref={end} />
      </div>

      <form className="composer" onSubmit={send}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe what's wrong…" maxLength={500} aria-label="Message" autoFocus={!embedded} />
        <button disabled={busy || !input.trim()}>Send <IconSend size={15} /></button>
      </form>
    </div>
  );
}
