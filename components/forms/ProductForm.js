"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FileField from "../FileField";
import { PRODUCT_CATEGORIES } from "@/lib/storeMeta";

const EMPTY = { name: "", price: "", category: "food", description: "", imageUrl: "" };

export default function ProductForm({ storeId }) {
  const router = useRouter();
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/stores/${storeId}/products`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not add the product.");
    setF(EMPTY);
    router.refresh();
  }

  return (
    <form className="prod-form" onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="r2">
        <div className="field"><label>Product name</label><input required value={f.name} onChange={set("name")} placeholder="Royal Canin adult 2kg" /></div>
        <div className="field"><label>Price (Rs)</label><input required inputMode="numeric" value={f.price} onChange={set("price")} placeholder="2500" /></div>
      </div>
      <div className="field">
        <label>Category</label>
        <select value={f.category} onChange={set("category")}>{Object.entries(PRODUCT_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      <div className="field"><label>Description</label><textarea rows={2} maxLength={500} value={f.description} onChange={set("description")} placeholder="Short details (optional)" /></div>
      <div className="field"><label>Photo</label><FileField kind="product" accept="image/png,image/jpeg,image/webp" label="Upload a product photo" value={f.imageUrl} onChange={(u) => setF({ ...f, imageUrl: u })} /></div>
      <button className="go" type="submit" disabled={busy}>{busy ? "Adding…" : "Add product"}</button>
    </form>
  );
}
