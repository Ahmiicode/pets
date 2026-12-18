import Link from "next/link";
import "../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DirCard from "@/components/directory/DirCard";
import { listShops } from "@/lib/directory";

export const metadata = { title: "Trusted pet shops — PawPoint" };
export const dynamic = "force-dynamic";

export default async function Shops({ searchParams }) {
  const sp = await searchParams;
  const one = (v) => (typeof v === "string" ? v.trim().slice(0, 60) : "");
  const q = one(sp.q), location = one(sp.location);
  const shops = await listShops({ q, location });
  return (
    <div className="pg-dir">
      <SiteHeader active="shops" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <div className="dr-head row">
          <div><h1 className="display">Trusted pet shops</h1><p>Food, toys, health and grooming from licensed local shops.</p></div>
          <Link className="dr-cta" href="/signup?role=shop">Open your shop</Link>
        </div>
        <form className="dr-filter" action="/shops">
          <input name="q" defaultValue={q} placeholder="Search shops or products…" aria-label="Search" />
          <input name="location" defaultValue={location} placeholder="Area or city" aria-label="Location" />
          <button type="submit">Search</button>
          {(q || location) && <Link className="dr-clear" href="/shops">Clear</Link>}
        </form>
        <div className="dr-grid">
          {shops.length === 0 && <div className="dr-empty">{q || location ? "No shops match your search." : "No verified shops yet. Own a pet shop? Join PawPoint and get verified."}</div>}
          {shops.map((s) => <DirCard key={s.id} item={s} kind="shop" />)}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
