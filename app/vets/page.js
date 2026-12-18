import Link from "next/link";
import "../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DirCard from "@/components/directory/DirCard";
import { listVets } from "@/lib/directory";
import { SPECIALTIES } from "@/lib/directoryMeta";

export const metadata = { title: "Verified vets & clinics — PawPoint" };
export const dynamic = "force-dynamic";

export default async function Vets({ searchParams }) {
  const sp = await searchParams;
  const one = (v) => (typeof v === "string" ? v.trim().slice(0, 60) : "");
  const q = one(sp.q), location = one(sp.location), specialty = SPECIALTIES.includes(sp.specialty) ? sp.specialty : "";
  const vets = await listVets({ q, location, specialty });
  return (
    <div className="pg-dir">
      <SiteHeader active="vets" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <div className="dr-head row">
          <div><h1 className="display">Verified vets &amp; clinics</h1><p>Every listing here has had its licence and vet registration checked by our team.</p></div>
          <Link className="dr-cta" href="/signup?role=vet">Join as a vet</Link>
        </div>
        <form className="dr-filter" action="/vets">
          <input name="q" defaultValue={q} placeholder="Search by name or specialty…" aria-label="Search" />
          <input name="location" defaultValue={location} placeholder="Area or city" aria-label="Location" />
          <select name="specialty" defaultValue={specialty} aria-label="Specialty">
            <option value="">All specialties</option>
            {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="submit">Search</button>
          {(q || location || specialty) && <Link className="dr-clear" href="/vets">Clear</Link>}
        </form>
        <div className="dr-grid">
          {vets.length === 0 && <div className="dr-empty">{q || location || specialty ? "No vets match your search." : "No verified vets yet. Are you a vet? Join PawPoint and get verified."}</div>}
          {vets.map((v) => <DirCard key={v.id} item={v} kind="vet" />)}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
