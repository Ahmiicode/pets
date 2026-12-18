"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import FileField from "../FileField";
import LocationPicker from "./LocationPicker";

const BLANK = { name: "", price: "", description: "", photoUrl: "", inStock: true };

export default function ShopForm({ initial, submitted }) {
  const router = useRouter();
  const [f, setF] = useState({
    shopName: "", phone: "", whatsappNumber: "", address: "", latitude: "", longitude: "",
    photoUrl: "", licenseDocUrl: "", ...initial,
  });
  const [products, setProducts] = useState(initial?.products?.length ? initial.products : [{ ...BLANK }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setP = (i, patch) => setProducts((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/profile/shop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, products }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || "Could not save your shop.");
    window.scrollTo({ top: 0, behavior: "smooth" });
    router.refresh();
  }

  return (
    <form className="ob-card" onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <h2>Shop details</h2>
      <div className="ob-field"><label htmlFor="sn">Shop name</label><input id="sn" required value={f.shopName} onChange={set("shopName")} placeholder="Happy Paws Pet Shop" /></div>
      <div className="ob-two">
        <div className="ob-field"><label htmlFor="ph">Phone</label><input id="ph" type="tel" value={f.phone} onChange={set("phone")} placeholder="+92 300 1234567" /></div>
        <div className="ob-field"><label htmlFor="wa">WhatsApp number</label><input id="wa" inputMode="tel" value={f.whatsappNumber} onChange={set("whatsappNumber")} placeholder="923001234567" /></div>
      </div>
      <div className="ob-hint" style={{ marginTop: -8, marginBottom: 14 }}>WhatsApp with country code, digits only. Customers tap it to message you.</div>
      <div className="ob-field"><label htmlFor="ad">Address</label><input id="ad" required value={f.address} onChange={set("address")} placeholder="Gulshan-e-Iqbal, Karachi" /></div>
      <LocationPicker lat={String(f.latitude)} lng={String(f.longitude)} onChange={(latitude, longitude) => setF((p) => ({ ...p, latitude, longitude }))} />

      <h2>Photo &amp; licence</h2>
      <div className="ob-field"><label>Shop photo</label><FileField kind="clinic" accept="image/png,image/jpeg,image/webp" label="Upload a photo" value={f.photoUrl} onChange={(u) => setF({ ...f, photoUrl: u })} /></div>
      <div className="ob-field"><label>Shop licence <em>(required)</em></label><FileField kind="certificate" label="Upload licence (image or PDF)" value={f.licenseDocUrl} onChange={(u) => setF({ ...f, licenseDocUrl: u })} /></div>
      <div className="ob-hint">Only our review team sees your licence.</div>

      <h2>Products</h2>
      <div className="ob-products">
        {products.map((p, i) => (
          <div className="ob-prod" key={i}>
            <div className="ob-two">
              <div className="ob-field"><label>Product name</label><input value={p.name} onChange={(e) => setP(i, { name: e.target.value })} placeholder="Royal Canin adult 2kg" /></div>
              <div className="ob-field"><label>Price (Rs)</label><input inputMode="numeric" value={p.price} onChange={(e) => setP(i, { price: e.target.value })} placeholder="2500" /></div>
            </div>
            <div className="ob-field"><label>Description <em>(optional)</em></label><input maxLength={500} value={p.description} onChange={(e) => setP(i, { description: e.target.value })} /></div>
            <div className="ob-prod-foot">
              <FileField kind="product" accept="image/png,image/jpeg,image/webp" label="Add photo" value={p.photoUrl} onChange={(u) => setP(i, { photoUrl: u })} />
              <label className="ob-stock"><input type="checkbox" checked={p.inStock} onChange={(e) => setP(i, { inStock: e.target.checked })} />In stock</label>
              <button type="button" className="ob-remove" onClick={() => setProducts((ps) => ps.filter((_, j) => j !== i))}>Remove</button>
            </div>
          </div>
        ))}
        <button type="button" className="ob-add" onClick={() => setProducts((ps) => [...ps, { ...BLANK }])}>+ Add a product</button>
      </div>

      <button className="ob-submit" type="submit" disabled={busy}>{busy ? "Saving…" : submitted ? "Save changes" : "Submit for review"}</button>
    </form>
  );
}
