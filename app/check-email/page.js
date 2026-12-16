import Link from "next/link";
import "../styles/auth.css";
import SiteHeader from "@/components/SiteHeader";
import ResendButton from "@/components/forms/ResendButton";
import { validEmail } from "@/lib/api";

export const metadata = { title: "Check your email — PawPoint" };

export default async function CheckEmail({ searchParams }) {
  const sp = await searchParams;
  const email = typeof sp.email === "string" && validEmail(sp.email) ? sp.email : "";
  const failed = sp.sent === "0";
  return (
    <div className="pg-auth">
      <SiteHeader variant="logo" />
      <div className="auth-wrap">
        <div className="auth-card wide" style={{ textAlign: "center" }}>
          <div className="mail-ic" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0A6B69" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7 8.5 6 8.5-6" /></svg>
          </div>
          <h1 className="display">{failed ? "Account created" : "Check your email"}</h1>
          {failed ? (
            <p className="sub-text">We couldn&apos;t send the verification email just now. Use the button below to try again.</p>
          ) : (
            <p className="sub-text">We sent a verification link to{email ? <> <b style={{ color: "var(--ink)" }}>{email}</b></> : " your email"}. Open it to activate your account, then log in.</p>
          )}
          {email && <ResendButton email={email} startCooldown={!failed} />}
          <div className="alt">Already verified? <Link href="/login">Log in</Link></div>
          <div className="alt" style={{ marginTop: 10, fontSize: 12 }}>Wrong address? <Link href="/signup">Start over</Link></div>
        </div>
      </div>
    </div>
  );
}
