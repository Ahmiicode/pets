"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FileField from "../FileField";

export default function VaccinationForm({ petId }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ vaccineName: "", dateGiven: "", nextDueDate: "", certificateUrl: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/pets/${petId}/vaccinations`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save.");
    setF({ vaccineName: "", dateGiven: "", nextDueDate: "", certificateUrl: "" });
    setOpen(false);
    router.refresh();
  }

  if (!open) {
    return <button type="button" className="lnk" style={{ marginTop: 16, background: "none", border: "none", padding: 0, fontWeight: 700, fontSize: 12.5, color: "var(--teal-dark)" }} onClick={() => setOpen(true)}>+ Add a vaccination record</button>;
  }
  return (
    <form className="vx-form" onSubmit={submit}>
      {error && <div className="form-error">{error}</div>}
      <div><label htmlFor="vn">Vaccine</label><input id="vn" type="text" required placeholder="Rabies" value={f.vaccineName} onChange={set("vaccineName")} /></div>
      <div className="r2">
        <div><label htmlFor="dg">Date given</label><input id="dg" type="date" required max={new Date().toISOString().slice(0, 10)} value={f.dateGiven} onChange={set("dateGiven")} /></div>
        <div><label htmlFor="nd">Next due <span style={{ fontWeight: 400 }}>(optional)</span></label><input id="nd" type="date" value={f.nextDueDate} onChange={set("nextDueDate")} /></div>
      </div>
      <FileField kind="certificate" label="Attach certificate photo or PDF" value={f.certificateUrl} onChange={(url) => setF({ ...f, certificateUrl: url })} />
      <div style={{ fontSize: 11.5, color: "var(--sub)" }}>New records are reviewed by our team before they show as verified.</div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="go" type="submit" disabled={busy} style={{ flex: 1 }}>{busy ? "Saving…" : "Submit for review"}</button>
        <button type="button" onClick={() => setOpen(false)} style={{ background: "none", border: "1px solid var(--line)", borderRadius: 10, padding: "0 16px", fontWeight: 600, fontSize: 13 }}>Cancel</button>
      </div>
    </form>
  );
}
