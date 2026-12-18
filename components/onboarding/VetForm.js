"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FileField from "../FileField";
import LocationPicker from "./LocationPicker";
import { SPECIALTIES, WEEK, DAY_LABEL } from "@/lib/directoryMeta";

export default function VetForm({ initial, submitted }) {
  const router = useRouter();
  const [f, setF] = useState({
    clinicName: "", phone: "", whatsappNumber: "", address: "", latitude: "", longitude: "",
    opensAt: "09:00", closesAt: "20:00", closedDays: ["sun"], specialties: [],
    photoUrl: "", licenseDocUrl: "", registrationDocUrl: "", ...initial,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (k, v) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/profile/vet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save your clinic.");
    window.scrollTo({ top: 0, behavior: "smooth" });
    router.refresh();
  }

  return (
    <form className="ob-card" onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <h2>Clinic details</h2>
      <div className="ob-field"><label htmlFor="cn">Clinic name</label><input id="cn" required value={f.clinicName} onChange={set("clinicName")} placeholder="City Vet Clinic" /></div>
      <div className="ob-two">
        <div className="ob-field"><label htmlFor="ph">Phone</label><input id="ph" type="tel" value={f.phone} onChange={set("phone")} placeholder="+92 300 1234567" /></div>
        <div className="ob-field"><label htmlFor="wa">WhatsApp number</label><input id="wa" inputMode="tel" value={f.whatsappNumber} onChange={set("whatsappNumber")} placeholder="923001234567" /></div>
      </div>
      <div className="ob-hint" style={{ marginTop: -8, marginBottom: 14 }}>WhatsApp with country code, digits only. Pet owners tap it to message you.</div>
      <div className="ob-field"><label htmlFor="ad">Address</label><input id="ad" required value={f.address} onChange={set("address")} placeholder="Gulshan-e-Iqbal, Karachi" /></div>
      <LocationPicker lat={String(f.latitude)} lng={String(f.longitude)} onChange={(latitude, longitude) => setF((p) => ({ ...p, latitude, longitude }))} />

      <h2>Opening hours</h2>
      <div className="ob-two">
        <div className="ob-field"><label htmlFor="op">Opens</label><input id="op" type="time" required value={f.opensAt} onChange={set("opensAt")} /></div>
        <div className="ob-field"><label htmlFor="cl">Closes</label><input id="cl" type="time" required value={f.closesAt} onChange={set("closesAt")} /></div>
      </div>
      <div className="ob-field">
        <label>Closed on</label>
        <div className="ob-checks">{WEEK.map((d) => <label key={d}><input type="checkbox" checked={f.closedDays.includes(d)} onChange={() => toggle("closedDays", d)} />{DAY_LABEL[d]}</label>)}</div>
      </div>

      <h2>Specialties</h2>
      <div className="ob-checks wrap">{SPECIALTIES.map((s) => <label key={s}><input type="checkbox" checked={f.specialties.includes(s)} onChange={() => toggle("specialties", s)} />{s}</label>)}</div>

      <h2>Photo &amp; documents</h2>
      <div className="ob-field"><label>Clinic photo</label><FileField kind="clinic" accept="image/png,image/jpeg,image/webp" label="Upload a photo" value={f.photoUrl} onChange={(u) => setF({ ...f, photoUrl: u })} /></div>
      <div className="ob-field"><label>Clinic licence <em>(required)</em></label><FileField kind="certificate" label="Upload licence (image or PDF)" value={f.licenseDocUrl} onChange={(u) => setF({ ...f, licenseDocUrl: u })} /></div>
      <div className="ob-field"><label>Vet registration <em>(required)</em></label><FileField kind="certificate" label="Upload registration (image or PDF)" value={f.registrationDocUrl} onChange={(u) => setF({ ...f, registrationDocUrl: u })} /></div>
      <div className="ob-hint">Only our review team sees your documents. They are never shown publicly.</div>

      <button className="ob-submit" type="submit" disabled={busy}>{busy ? "Saving…" : submitted ? "Save changes" : "Submit for review"}</button>
    </form>
  );
}
