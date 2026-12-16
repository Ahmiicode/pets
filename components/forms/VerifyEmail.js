"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function VerifyEmail({ token }) {
  const router = useRouter();
  const [state, setState] = useState({ status: "loading", error: "" });
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // React strict mode runs effects twice in dev; the token is single-use
    ran.current = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
        const data = await res.json();
        if (res.ok) {
          setState({ status: "ok", error: "" });
          setTimeout(() => router.push(data.redirect || "/login?verified=1"), 1800);
        } else setState({ status: "error", error: data.error });
      } catch {
        setState({ status: "error", error: "Network error. Please try again." });
      }
    })();
  }, [token, router]);

  if (state.status === "loading") return <><div className="spinner" role="status" aria-label="Verifying" style={{ margin: "6px auto 20px" }} /><p className="sub-text">Verifying your email…</p></>;
  if (state.status === "ok") return (
    <>
      <div className="mail-ic ok" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#2E6B4F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 9.5 17 19 7" /></svg></div>
      <h1 className="display">Email verified</h1>
      <p className="sub-text">Your account is active. Taking you to the login page…</p>
      <Link className="btn-dark" href="/login?verified=1">Log in now</Link>
    </>
  );
  return (
    <>
      <div className="mail-ic bad" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C0493A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6 6 18" /></svg></div>
      <h1 className="display">Link not valid</h1>
      <p className="sub-text">{state.error}</p>
      <Link className="btn-dark" href="/login">Go to log in</Link>
    </>
  );
}
