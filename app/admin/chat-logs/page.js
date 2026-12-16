import AdminShell from "@/components/admin/AdminShell";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import ChatLog from "@/models/ChatLog";
import "@/models/User";
import "@/models/Pet";

export const metadata = { title: "Chatbot logs — PawPoint Admin" };
const SEV = ["emergency", "moderate", "mild"];

export default async function ChatLogs({ searchParams }) {
  await connectDB();
  const sev = (await searchParams).severity;
  const q = SEV.includes(sev) ? { severity: sev } : {};
  const [logs, counts] = await Promise.all([
    ChatLog.find(q).sort({ updatedAt: -1 }).limit(100).populate("userId", "name").populate("petId", "name species").lean(),
    ChatLog.aggregate([{ $group: { _id: "$severity", n: { $sum: 1 } } }]),
  ]);
  const n = (k) => counts.find((c) => c._id === k)?.n || 0;
  const all = counts.reduce((a, c) => a + c.n, 0);

  return (
    <AdminShell active="logs" back="/admin">
      <div className="top-row logs">
        <div>
          <h1 className="display">Chatbot logs</h1>
          <div className="sub">Past AI conversations and the final severity the bot assigned.</div>
        </div>
      </div>

      <div className="filter-row" style={{ marginTop: 0 }}>
        <Link className={`filter${!q.severity ? " active" : ""}`} href="/admin/chat-logs">All &middot; {all}</Link>
        {SEV.map((s) => (
          <Link key={s} className={`filter${q.severity === s ? " active" : ""}`} href={`/admin/chat-logs?severity=${s}`}>{s[0].toUpperCase() + s.slice(1)} &middot; {n(s)}</Link>
        ))}
      </div>

      <div className="log-list">
        {logs.length === 0 && <div className="q-empty">No conversations yet.</div>}
        {logs.map((l) => {
          const firstUser = l.messages.find((m) => m.role === "user");
          const turns = l.messages.filter((m) => m.role === "user").length;
          return (
            <details className="log" key={String(l._id)}>
              <summary>
                <div className="lt">
                  <div className="lq">{firstUser?.content || "(empty)"}</div>
                  <div className="lm">{l.userId?.name || "Guest"}{l.petId ? ` · ${l.petId.name} (${l.petId.species})` : ""} · {turns} message{turns === 1 ? "" : "s"} · {timeAgo(l.updatedAt)}</div>
                </div>
                <span className={`sev ${l.severity || "none"}`}>{l.severity ? l.severity[0].toUpperCase() + l.severity.slice(1) : "Unclassified"}</span>
              </summary>
              <div className="convo">
                {l.messages.map((m, i) => (
                  <div className="msg" key={i}><b>{m.role === "user" ? "Owner" : "PawPoint AI"}{m.severity ? ` · ${m.severity}` : ""}</b>{m.content}</div>
                ))}
              </div>
            </details>
          );
        })}
      </div>
    </AdminShell>
  );
}
