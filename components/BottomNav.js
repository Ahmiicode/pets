"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconHome, IconPinDot, IconChat, IconPaw, IconMail } from "./icons";
import UnreadBadge from "./messages/UnreadBadge";

const TABS = [
  { href: "/", label: "Home", Icon: IconHome, match: (p) => p === "/" },
  { href: "/clinics", label: "Clinics", Icon: IconPinDot, match: (p) => p.startsWith("/clinics") },
  { href: "/chat", label: "AI Chat", Icon: IconChat, match: (p) => p.startsWith("/chat"), center: true },
  { href: "/dashboard", label: "My pets", Icon: IconPaw, match: (p) => p.startsWith("/dashboard") },
  { href: "/messages", label: "Messages", Icon: IconMail, match: (p) => p.startsWith("/messages"), badge: true },
];

// Phone-only app-style tab bar (hidden ≥ 981px by CSS).
export default function BottomNav() {
  const path = usePathname();
  return (
    <>
      <nav className="bn no-print" aria-label="Main">
        {TABS.map(({ href, label, Icon, match, center, badge }) => {
          const active = match(path);
          return (
            <Link key={href} href={href} className={`bn-item${active ? " active" : ""}${center ? " center" : ""}`} aria-current={active ? "page" : undefined}>
              <span className="bn-ic"><Icon size={center ? 24 : 22} sw={active ? 2.2 : 1.9} />{badge && <UnreadBadge />}</span>
              <span className="bn-lb">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="bn-spacer no-print" aria-hidden="true" />
    </>
  );
}
