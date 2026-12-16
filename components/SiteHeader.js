import Link from "next/link";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import { getSession } from "@/lib/auth";

// variant "full" = nav + CTA (Home, Services, Clinics). variant "logo" = logo only (auth / profile / chat).
export default async function SiteHeader({ active, variant = "full" }) {
  if (variant === "logo") {
    return <header className="site-header"><div className="wrap"><Logo /></div></header>;
  }
  const session = await getSession();
  const cta = session
    ? { href: session.role === "admin" ? "/admin" : "/dashboard", label: session.role === "admin" ? "Admin" : "Dashboard" }
    : { href: "/signup", label: "Get Started" };
  const links = [
    { href: "/", label: "Home", key: "home" },
    { href: "/services", label: "Services", key: "services" },
    { href: "/clinics", label: "Clinics", key: "clinics" },
    { href: "/stores", label: "Stores", key: "stores" },
    { href: "/chat", label: "AI chat", key: "chat" },
    { href: "/#how", label: "How it works" },
    { href: "/#about", label: "About" },
  ];
  const mobile = session ? links : [...links, { href: "/login", label: "Log in" }];
  return (
    <header className="site-header">
      <div className="wrap">
        <Logo tagline />
        <nav className="site-nav">
          {links.map((l) => <Link key={l.href} className={active === l.key ? "active" : ""} href={l.href}>{l.label}</Link>)}
        </nav>
        <div className="hdr-actions">
          {!session && <Link className="hlink" href="/login">Log in</Link>}
          <Link className="hbtn" href={cta.href}>{cta.label}</Link>
          <MobileNav links={mobile} />
        </div>
      </div>
    </header>
  );
}
