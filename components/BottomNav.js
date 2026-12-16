"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconHome, IconPinDot, IconChat, IconPaw, IconGrid } from "./icons";

const TABS = [
  { href: "/", label: "Home", Icon: IconHome, match: (p) => p === "/" },
  { href: "/clinics", label: "Clinics", Icon: IconPinDot, match: (p) => p.startsWith("/clinics") },
  { href: "/chat", label: "AI Chat", Icon: IconChat, match: (p) => p.startsWith("/chat"), center: true },
  { href: "/dashboard", label: "My pets", Icon: IconPaw, match: (p) => p.startsWith("/dashboard") },
  { href: "/services", label: "Services", Icon: IconGrid, match: (p) => p.startsWith("/services") },
];

// Phone-only app-style tab bar (hidden ≥ 981px by CSS).
export default function BottomNav() {
  const path = usePathname();
  return (
    <>
      <nav className="bn no-print" aria-label="Main">
        {TABS.map(({ href, label, Icon, match, center }) => {
          const active = match(path);
          return (
            <Link key={href} href={href} className={`bn-item${active ? " active" : ""}${center ? " center" : ""}`} aria-current={active ? "page" : undefined}>
              <span className="bn-ic"><Icon size={center ? 24 : 22} sw={active ? 2.2 : 1.9} /></span>
              <span className="bn-lb">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="bn-spacer no-print" aria-hidden="true" />
    </>
  );
}
