"use client";
import { usePathname } from "next/navigation";
import ChatWidget from "./ChatWidget";
import BottomNav from "./BottomNav";

// App-wide chrome rendered from the root layout: floating chat (desktop) + bottom tab bar (phones).
const NO_CHROME = ["/admin"];                         // admin has its own shell
const NO_NAV = ["/login", "/signup", "/profile"];     // focused forms: no tab bar
const NO_WIDGET = ["/chat", "/verify", "/messages", ...NO_NAV];    // already on chat / printable / forms

const starts = (p, list) => list.some((x) => p === x || p.startsWith(x + "/"));

export default function AppChrome() {
  const path = usePathname() || "/";
  if (starts(path, NO_CHROME)) return null;
  return (
    <>
      {!starts(path, NO_WIDGET) && <ChatWidget />}
      {!starts(path, NO_NAV) && !path.startsWith("/messages/") && <BottomNav />}
    </>
  );
}
