import Link from "next/link";
import { redirect } from "next/navigation";
import "../styles/auth.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import { Suspense } from "react";
import LoginForm from "@/components/forms/LoginForm";
import { getSession } from "@/lib/auth";
import { homeFor } from "@/lib/roles";

export const metadata = { title: "Log in — PawPoint" };

export default async function LoginPage() {
  const s = await getSession();
  if (s) redirect(homeFor(s.role));
  return (
    <div className="pg-auth">
      <SiteHeader variant="logo" />
      <div className="wrap back-row"><BackButton fallback="/" /></div>
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="eyebrow">Welcome back</div>
          <h1 className="display">Log in to PawPoint</h1>
          <p className="sub-text">Access your pet&apos;s records, reminders, and AI chat.</p>
          <Suspense><LoginForm /></Suspense>
          <div className="alt">New to PawPoint? <Link href="/signup">Create an account</Link></div>
        </div>
      </div>
    </div>
  );
}
