"use client";
import Link from "next/link";
import { useState } from "react";
import PasswordField from "../PasswordField";
import { useSubmit } from "./useSubmit";

export default function SignupForm() {
  const { send, error, busy } = useSubmit();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", password: "", terms: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <form onSubmit={(e) => { e.preventDefault(); send("/api/auth/signup", f); }}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="row2">
        <div className="field">
          <label htmlFor="fname">First name</label>
          <input id="fname" type="text" required autoComplete="given-name" placeholder="Ahmad" value={f.firstName} onChange={set("firstName")} />
        </div>
        <div className="field">
          <label htmlFor="lname">Last name</label>
          <input id="lname" type="text" autoComplete="family-name" placeholder="Naeem" value={f.lastName} onChange={set("lastName")} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set("email")} />
      </div>
      <div className="field">
        <label htmlFor="pw">Password</label>
        <PasswordField id="pw" minLength={8} autoComplete="new-password" placeholder="At least 8 characters" value={f.password} onChange={set("password")} />
      </div>
      <label className="terms"><input type="checkbox" checked={f.terms} onChange={set("terms")} />I agree to the&nbsp;<Link href="#">Terms</Link>&nbsp;and&nbsp;<Link href="#">Privacy Policy</Link>.</label>
      <button className="submit" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    </form>
  );
}
