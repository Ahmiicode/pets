import Link from "next/link";
import { redirect } from "next/navigation";
import "../styles/auth.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SignupForm from "@/components/forms/SignupForm";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Sign up — PawPoint" };

export default async function SignupPage() {
  const s = await getSession();
  if (s) redirect(s.role === "admin" ? "/admin" : "/dashboard");
  return (
    <div className="pg-auth">
      <SiteHeader variant="logo" />
      <div className="wrap back-row"><BackButton fallback="/" /></div>
      <div className="auth-wrap">
        <div className="auth-card wide">
          <div className="eyebrow">Get started</div>
          <h1 className="display">Create your account</h1>
          <p className="sub-text">Free to join &mdash; set up your pet&apos;s profile next.</p>
          <SignupForm />
          <div className="alt">Already have an account? <Link href="/login">Log in</Link></div>
        </div>
      </div>
    </div>
  );
}
