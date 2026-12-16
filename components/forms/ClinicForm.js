"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FileField from "../FileField";
import { defaultHours, DAYS } from "@/lib/clinicHours";

const NAMES = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
const ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

// mode "admin": admin may publish immediately (status verified). mode "public": always submitted as pending.
export default function ClinicForm({ mode = "public" }) {
  const router = useRouter();
  const [f, setF] = useState({ name: "", address: "", phone: "", lat: "", lng: "", open: "09:00", close: "20:00", closed: ["sun"], photoUrl: "", documentUrl: "", publish: false });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  function useMyLocation() {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => setF((p) => ({ ...p, lat: coords.latitude.toFixed(6), lng: coords.longitude.toFixed(6) })),
      () => setError("Couldn't get your location — enter the coordinates manually.")
    );
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = {
      name: f.name, address: f.address, phone: f.phone, lat: f.lat, lng: f.lng,
      hours: defaultHours(f.open, f.close, f.closed),
      photoUrl: f.photoUrl, documentUrl: f.documentUrl,
      status: mode === "admin" && f.publish ? "verified" : "pending",
    };
    const res = await fetch("/api/clinics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save the clinic.");
    if (mode === "admin") { router.push("/admin/clinics"); router.refresh(); }
    else setDone(true);
  }

  if (done) return <div className="form-ok">Thanks — your clinic was submitted. It will appear on the map once our team has verified your documents.</div>;

  return (
    <form className="clinic-form" onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="field"><label htmlFor="cn">Clinic name</label><input id="cn" required value={f.name} onChange={set("name")} placeholder="City Vet Clinic" /></div>
      <div className="field"><label htmlFor="ca">Address</label><input id="ca" required value={f.address} onChange={set("address")} placeholder="Gulshan-e-Iqbal, Karachi" /></div>
      <div className="field"><label htmlFor="cp">Phone</label><input id="cp" type="tel" value={f.phone} onChange={set("phone")} placeholder="+92 300 1234567" /></div>
      <div className="r2 field">
        <div><label htmlFor="la">Latitude</label><input id="la" required inputMode="decimal" value={f.lat} onChange={set("lat")} placeholder="24.9215" /></div>
        <div><label htmlFor="ln">Longitude</label><input id="ln" required inputMode="decimal" value={f.lng} onChange={set("lng")} placeholder="67.0924" /></div>
      </div>
      <div className="hint" style={{ marginTop: -8, marginBottom: 16 }}>
        <button type="button" onClick={useMyLocation} style={{ background: "none", border: "none", padding: 0, color: "var(--teal-dark)", fontWeight: 700, fontSize: 11.5, textDecoration: "underline" }}>Use my current location</button>
      </div>
      <div className="r2 field">
        <div><label htmlFor="ho">Opens</label><input id="ho" type="time" required value={f.open} onChange={set("open")} /></div>
        <div><label htmlFor="hc">Closes</label><input id="hc" type="time" required value={f.close} onChange={set("close")} /></div>
      </div>
      <div className="field">
        <label>Closed on</label>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 13 }}>
          {ORDER.map((d) => (
            <label key={d} style={{ display: "flex", gap: 6, alignItems: "center", margin: 0, fontWeight: 500 }}>
              <input type="checkbox" style={{ width: "auto" }} checked={f.closed.includes(d)} onChange={(e) => setF({ ...f, closed: e.target.checked ? [...f.closed, d] : f.closed.filter((x) => x !== d) })} />{NAMES[d]}
            </label>
          ))}
        </div>
        <div className="hint">Times are in the clinic&apos;s local time zone.</div>
      </div>
      <div className="field"><label>Clinic photo</label><FileField kind="clinic" accept="image/png,image/jpeg,image/webp" label="Upload a photo" value={f.photoUrl} onChange={(u) => setF({ ...f, photoUrl: u })} /></div>
      <div className="field"><label>Business licence &amp; vet registration</label><FileField kind="certificate" label="Upload documents (image or PDF)" value={f.documentUrl} onChange={(u) => setF({ ...f, documentUrl: u })} /></div>
      {mode === "admin" && (
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600, color: "var(--ink)", marginBottom: 18 }}>
          <input type="checkbox" style={{ width: "auto" }} checked={f.publish} onChange={(e) => setF({ ...f, publish: e.target.checked })} />Publish immediately (skip the verification queue)
        </label>
      )}
      <button className="go" type="submit" disabled={busy}>{busy ? "Saving…" : mode === "admin" ? "Add clinic" : "Submit for verification"}</button>
    </form>
  );
}
