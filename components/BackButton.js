"use client";
import { useRouter } from "next/navigation";
import { IconBack } from "./icons";

// Goes back in history when there is any; otherwise falls back to a sensible page.
export default function BackButton({ fallback = "/", label = "Back", className = "" }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={`back-btn no-print ${className}`}
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
    >
      <IconBack size={15} sw={2.2} />
      {label}
    </button>
  );
}
