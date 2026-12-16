"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IconMenu, IconClose } from "./icons";

export default function MobileNav({ links }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <button className="menu-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <IconClose size={20} /> : <IconMenu size={20} />}
      </button>
      {open && (
        <div className="mobile-menu" onClick={() => setOpen(false)}>
          <nav>
            {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
        </div>
      )}
    </>
  );
}
