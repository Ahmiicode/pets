"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton({ className = "logout", children = "Log out" }) {
  const router = useRouter();
  return (
    <button
      className={className}
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
    >
      {children}
    </button>
  );
}
