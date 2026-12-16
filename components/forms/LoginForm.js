"use client";
import Link from "next/link";
import { useState } from "react";
import PasswordField from "../PasswordField";
import { useSearchParams } from "next/navigation";
import ResendButton from "./ResendButton";
import { useSubmit } from "./useSubmit";

export default function LoginForm() {
  const { send, error, busy, info } = useSubmit();
  const justVerified = useSearchParams().get("verified") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form onSubmit={(e) => { e.preventDefault(); send("/api/auth/login", { email, password }); }}>
      {justVerified && !error && <div className="form-ok" role="status">Email verified. You can log in now.</div>}
      {error && <div className="form-error" role="alert">{error}</div>}
      {info?.code === "unverified" && <div style={{ marginBottom: 18 }}><ResendButton email={info.email} /></div>}
      <div className="field">
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="pw">Password</label>
        <PasswordField id="pw" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="row-between">
        <label className="remember"><input type="checkbox" defaultChecked />Remember me</label>
        <Link href="#">Forgot password?</Link>
      </div>
      <button className="submit" type="submit" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
    </form>
  );
}
