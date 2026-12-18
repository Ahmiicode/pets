"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconCheck } from "../icons";

// Approve / Reject (with a required reason) for a vet, shop or Find-a-Match listing. Any state can move to any other.
export default function ApprovalButtons({ type, id, status, canApprove = true }) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function act(action) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/approvals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, id, action, reason }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Failed.");
    setRejecting(false);
    router.refresh();
  }

  if (rejecting) {
    return (
      <div className="reject-box">
        <input autoFocus placeholder="Reason for rejecting" value={reason} onChange={(e) => setReason(e.target.value)} onKeyDown={(e) => e.key === "Enter" && reason.trim() && act("reject")} />
        <button className="btn-reject" disabled={busy || !reason.trim()} onClick={() => act("reject")}>{busy ? "…" : "Confirm"}</button>
        <button className="btn-reject" onClick={() => { setRejecting(false); setError(""); }}>Cancel</button>
        {error && <span style={{ color: "#C0493A", fontSize: 12 }}>{error}</span>}
      </div>
    );
  }
  return (
    <>
      {status !== "rejected" && <button className="btn-reject" disabled={busy} onClick={() => setRejecting(true)}>{status === "approved" ? "Revoke" : "Reject"}</button>}
      {status !== "approved" && (
        <button className="btn-approve" disabled={busy || !canApprove} onClick={() => act("approve")} title={canApprove ? "" : "Nothing submitted yet"}>
          <IconCheck size={13} color="#fff" sw={2.4} />{busy ? "…" : "Approve"}
        </button>
      )}
      {error && <span style={{ color: "#C0493A", fontSize: 12 }}>{error}</span>}
    </>
  );
}
