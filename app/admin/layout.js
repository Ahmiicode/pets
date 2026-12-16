import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Admin — PawPoint", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Every /admin page is gated here (not linked from the public nav).
export default async function AdminLayout({ children }) {
  await requireAdmin();
  return children;
}
