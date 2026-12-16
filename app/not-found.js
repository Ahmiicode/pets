import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata = { title: "Page not found — PawPoint" };

export default function NotFound() {
  return (
    <div className="state-page">
      <SiteHeader />
      <div className="state-body">
        <div className="state-card">
          <div className="big">404</div>
          <h1 className="display">This page wandered off.</h1>
          <p>The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back on the trail.</p>
          <div className="state-actions">
            <Link className="btn-dark" href="/">Go home</Link>
            <Link className="btn-line" href="/clinics">Find a clinic</Link>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
