"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Img from "../Img";
import TypeIcon from "./TypeIcon";
import { timeAgo } from "@/lib/format";

// Conversation list; re-fetches every 10 seconds while the tab is visible.
export default function Inbox({ initial }) {
  const [list, setList] = useState(initial);
  useEffect(() => {
    const load = () => document.visibilityState === "visible" &&
      fetch("/api/conversations", { cache: "no-store" }).then((r) => r.ok && r.json()).then((d) => d && setList(d.conversations)).catch(() => {});
    const t = setInterval(load, 10000);
    window.addEventListener("focus", load);
    return () => { clearInterval(t); window.removeEventListener("focus", load); };
  }, []);

  if (!list.length) return <div className="ms-empty">No messages yet. Message a vet, a shop or another pet owner and your chats will show up here.</div>;
  return (
    <div className="ms-list">
      {list.map((c) => (
        <Link key={c.id} href={`/messages/${c.id}`} className={`ms-row${c.unread ? " unread" : ""}`}>
          <div className="ms-av">{c.context.photoUrl ? <Img src={c.context.photoUrl} alt="" /> : <span>{c.context.name[0]}</span>}</div>
          <div className="ms-main">
            <div className="ms-line1"><TypeIcon type={c.contextType} size={13} /><span className="ms-about">About: {c.context.name}</span><time>{timeAgo(c.lastMessageAt)}</time></div>
            <div className="ms-line2"><b>{c.other}</b> · {c.lastMessage}</div>
          </div>
          {c.unread > 0 && <span className="ms-unread">{c.unread > 9 ? "9+" : c.unread}</span>}
        </Link>
      ))}
    </div>
  );
}
