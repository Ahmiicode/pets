"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FileField from "../FileField";
import { STORE_TYPES } from "@/lib/storeMeta";

// mode "admin": may publish immediately. mode "public": submitted as pending for review.
export default function StoreForm({ mode = "public" }) {
  const router = useRouter();
  const [f, setF] = useState({ name: "", category: "store", description: "", address: "", phone: "", logoUrl: "", publish: false });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/stores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, status: mode === "admin" && f.publish ? "verified" : "pending" }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save the store.");
    router.push(data.redirect || "/stores/manage");
    router.refresh();
  }

  return (
    <form className="clinic-form" onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="field"><label htmlFor="sn">Store name</label><input id="sn" required value={f.name} onChange={set("name")} placeholder="Happy Paws Pet Shop" /></div>
      <div className="field">
        <label htmlFor="sc">Type</label>
        <select id="sc" value={f.category} onChange={set("category")}>{Object.entries(STORE_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <div className="field"><label htmlFor="sd">About the store</label><textarea id="sd" rows={3} maxLength={600} value={f.description} onChange={set("description")} placeholder="What you sell, delivery areas, opening hours…" /></div>
      <div className="field"><label htmlFor="sa">Address</label><input id="sa" value={f.address} onChange={set("address")} placeholder="Gulshan-e-Iqbal, Karachi" /></div>
      <div className="field"><label htmlFor="sp">Phone / WhatsApp</label><input id="sp" type="tel" value={f.phone} onChange={set("phone")} placeholder="+92 300 1234567" /></div>
      <div className="field"><label>Logo or storefront photo</label><FileField kind="store" accept="image/png,image/jpeg,image/webp" label="Upload an image" value={f.logoUrl} onChange={(u) => setF({ ...f, logoUrl: u })} /></div>
      {mode === "admin" && (
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600, color: "var(--ink)", marginBottom: 18 }}>
          <input type="checkbox" style={{ width: "auto" }} checked={f.publish} onChange={(e) => setF({ ...f, publish: e.target.checked })} />Publish immediately (skip review)
        </label>
      )}
      <button className="go" type="submit" disabled={busy}>{busy ? "Saving…" : mode === "admin" ? "Add store" : "Submit for review"}</button>
    </form>
  );
}
