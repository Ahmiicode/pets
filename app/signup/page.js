import Link from "next/link";
import { redirect } from "next/navigation";
import "../styles/auth.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SignupForm from "@/components/forms/SignupForm";
import { getSession } from "@/lib/auth";
import { homeFor } from "@/lib/roles";

export const metadata = { title: "Sign up — PawPoint" };

export default async function SignupPage({ searchParams }) {
  const r = (await searchParams).role;
  const initialRole = r === "vet" || r === "shop" ? r : "pet_owner";
  const s = await getSession();
  if (s) redirect(homeFor(s.role));
  return (
    <div className="pg-auth">
      <SiteHeader variant="logo" />
      <div className="wrap back-row"><BackButton fallback="/" /></div>
      <div className="auth-wrap">
        <div className="auth-card wide">
          <div className="eyebrow">Get started</div>
          <h1 className="display">Create your account</h1>
          <p className="sub-text">Free to join. Choose how you&apos;ll use PawPoint.</p>
          <SignupForm initialRole={initialRole} />
          <div className="alt">Already have an account? <Link href="/login">Log in</Link></div>
        </div>
      </div>
    </div>
  );
}
