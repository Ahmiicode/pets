"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** Small helper: POST/PUT JSON, show the server's error, follow `redirect` on success. */
export function useSubmit() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState(null); // extra fields from a failed response, e.g. { code, email }

  async function send(url, body, method = "POST") {
    setBusy(true);
    setError("");
    setInfo(null);
    try {
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setInfo(data);
        setBusy(false);
        return null;
      }
      if (data.redirect) {
        router.push(data.redirect);
        router.refresh();
      }
      setBusy(false);
      return data;
    } catch {
      setError("Network error. Please try again.");
      setBusy(false);
      return null;
    }
  }
  return { send, error, busy, info, setError, router };
}
