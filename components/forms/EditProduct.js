"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FileField from "../FileField";
import { PRODUCT_CATEGORIES } from "@/lib/storeMeta";

// "Edit" button on a manage-mode product card; opens an inline form and saves with PUT /api/products/[id].
export default function EditProduct({ p }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: p.name, price: String(p.price), category: p.category, description: p.description || "", imageUrl: "", inStock: p.inStock !== false });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/products/${p.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save.");
    setOpen(false);
    router.refresh();
  }

  if (!open) return <button type="button" className="btn-edit" onClick={() => setOpen(true)}>Edit</button>;
  return (
    <form className="edit-pop prod-form" onSubmit={save}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="field"><label>Name</label><input required value={f.name} onChange={set("name")} /></div>
      <div className="field"><label>Price (Rs)</label><input required inputMode="numeric" value={f.price} onChange={set("price")} /></div>
      <div className="field"><label>Category</label><select value={f.category} onChange={set("category")}>{Object.entries(PRODUCT_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="field"><label>Description</label><textarea rows={2} maxLength={500} value={f.description} onChange={set("description")} /></div>
      <div className="field"><label>New photo (optional)</label><FileField kind="product" accept="image/png,image/jpeg,image/webp" label="Replace photo" value={f.imageUrl} onChange={(u) => setF({ ...f, imageUrl: u })} /></div>
      <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600, marginBottom: 12 }}>
        <input type="checkbox" style={{ width: "auto" }} checked={f.inStock} onChange={(e) => setF({ ...f, inStock: e.target.checked })} />In stock
      </label>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="go" type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        <button type="button" className="btn-edit" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
