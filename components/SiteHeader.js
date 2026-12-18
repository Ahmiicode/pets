import Link from "next/link";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import { getSession } from "@/lib/auth";
import { homeFor } from "@/lib/roles";

// variant "full" = nav + CTA (Home, Services, Clinics). variant "logo" = logo only (auth / profile / chat).
export default async function SiteHeader({ active, variant = "full" }) {
  if (variant === "logo") {
    return <header className="site-header"><div className="wrap"><Logo /></div></header>;
  }
  const session = await getSession();
  const cta = session
    ? { href: homeFor(session.role), label: { admin: "Admin", vet: "My clinic", shop: "My shop" }[session.role] || "Dashboard" }
    : { href: "/signup", label: "Get Started" };
  const links = [
    { href: "/", label: "Home", key: "home" },
    { href: "/vets", label: "Vets", key: "vets" },
    { href: "/clinics", label: "Clinics", key: "clinics" },
    { href: "/shops", label: "Shops", key: "shops" },
    { href: "/match", label: "Find a Match", key: "match" },
    { href: "/chat", label: "AI chat", key: "chat" },
    { href: "/services", label: "Services", key: "services" },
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
