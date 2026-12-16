"use client";
import Link from "next/link";
import { useState } from "react";
import "@/app/styles/chat.css";
import ChatClient from "./ChatClient";
import { IconChat, IconClose, IconExpand } from "./icons";

// Floating chat available on every public page (desktop). On phones the bottom nav's Chat tab opens /chat instead.
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false); // mount once, keep the conversation when closed
  const [pets, setPets] = useState([]);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && !ready) {
      try {
        const res = await fetch("/api/pets"); // 401 for guests -> no pets, chat still works
        if (res.ok) {
          const data = await res.json();
          setPets(data.pets.map((p) => ({ id: p._id, name: p.name, species: p.species })));
        }
      } catch {}
      setReady(true);
    }
  }

  return (
    <>
      {ready && (
        <section className="cw-panel" hidden={!open} aria-label="AI first-aid chat">
          <div className="cw-head">
            <div className="cw-title"><span className="cw-ic"><IconChat size={16} color="#fff" /></span><div><b>PawPoint AI</b><small>First-aid assistant</small></div></div>
            <div className="cw-btns">
              <Link href="/chat" aria-label="Open full page chat" title="Open full page"><IconExpand size={16} /></Link>
              <button onClick={() => setOpen(false)} aria-label="Close chat"><IconClose size={18} /></button>
            </div>
          </div>
          <div className="cw-body"><div className="pg-chat"><ChatClient pets={pets} embedded /></div></div>
        </section>
      )}
      <button className={`cw-fab${open ? " is-open" : ""}`} onClick={toggle} aria-label={open ? "Close AI chat" : "Open AI chat"} aria-expanded={open}>
        {open ? <IconClose size={20} color="#fff" /> : <IconChat size={20} color="#fff" />}
        <span>{open ? "Close" : "Ask AI"}</span>
      </button>
    </>
  );
}
