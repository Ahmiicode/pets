"use client";
import { useRef, useState } from "react";

// Compact file picker (used inside dashboard / admin forms). Uploads to Cloudinary via /api/upload.
export default function FileField({ kind, value, onChange, label = "Attach file", accept = "image/png,image/jpeg,image/webp,application/pdf" }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr("");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) setErr(data.error || "Upload failed.");
      else onChange(data.url);
    } catch {
      setErr("Upload failed.");
    }
    setBusy(false);
    e.target.value = "";
  }

  return (
    <div>
      <button type="button" className="file-btn" style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }} onClick={() => input.current?.click()}>
        {busy ? "Uploading…" : value ? "File attached — replace" : label}
      </button>
      {value && !busy && <a href={value} target="_blank" rel="noreferrer" style={{ marginLeft: 10, fontSize: 12, color: "var(--sub)", textDecoration: "underline" }}>view</a>}
      {err && <div style={{ color: "#C0493A", fontSize: 12, marginTop: 4 }}>{err}</div>}
      <input ref={input} type="file" accept={accept} onChange={pick} style={{ display: "none" }} />
    </div>
  );
}
