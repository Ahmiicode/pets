"use client";
import Link from "next/link";
import { useState } from "react";
import PasswordField from "../PasswordField";
import { useSubmit } from "./useSubmit";

const ROLES = [
  { key: "pet_owner", title: "I'm a Pet Owner", sub: "Records, reminders, AI help" },
  { key: "vet", title: "I'm a Vet or Clinic", sub: "Get verified, reach pet owners" },
  { key: "shop", title: "I'm a Shop Owner", sub: "List your shop and products" },
];

export default function SignupForm({ initialRole = "pet_owner" }) {
  const { send, error, busy } = useSubmit();
  const [f, setF] = useState({ role: initialRole, firstName: "", lastName: "", email: "", password: "", terms: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <form onSubmit={(e) => { e.preventDefault(); send("/api/auth/signup", f); }}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="role-pick" role="radiogroup" aria-label="Account type">
        {ROLES.map((r) => (
          <button type="button" key={r.key} role="radio" aria-checked={f.role === r.key} className={`role-card${f.role === r.key ? " active" : ""}`} onClick={() => setF({ ...f, role: r.key })}>
            <b>{r.title}</b><span>{r.sub}</span>
          </button>
        ))}
      </div>
      {f.role !== "pet_owner" && <div className="form-ok" style={{ background: "var(--card-butter)", color: "#A8762E" }}>After you verify your email you&apos;ll add your {f.role === "vet" ? "clinic" : "shop"} details and documents. Our team reviews them before you appear publicly.</div>}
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
      <button className="submit" type="submit" disabled={busy}>{busy ? "Creating account…" : f.role === "pet_owner" ? "Create account" : "Continue"}</button>
    </form>
  );
}
