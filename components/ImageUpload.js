"use client";
import { useRef, useState } from "react";
import { IconUpload } from "./icons";

// Dashed upload box from the design. Uploads to /api/upload (Cloudinary) and reports the URL.
export default function ImageUpload({ kind = "pet", value, onChange, title = "Upload a photo", hint = "PNG or JPG, up to 5MB", accept = "image/png,image/jpeg,image/webp" }) {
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
      setErr("Upload failed. Check your connection.");
    }
    setBusy(false);
    e.target.value = "";
  }

  const isImg = value && !/\.pdf($|\?)/i.test(value);
  return (
    <>
      <div className="upload-box" onClick={() => input.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && input.current?.click()}>
        {isImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="preview" src={value} alt="Uploaded" />
        ) : (
          <div className="ic"><IconUpload size={20} color="#A8762E" /></div>
        )}
        <div className="t">{busy ? "Uploading…" : value ? "Photo uploaded — click to replace" : title}</div>
        <div className="s">{hint}</div>
        <input ref={input} type="file" accept={accept} onChange={pick} />
      </div>
      {err && <div className="form-error">{err}</div>}
    </>
  );
}
