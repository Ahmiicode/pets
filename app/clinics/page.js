import Link from "next/link";
import "../styles/misc.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ClinicFinder from "@/components/ClinicFinder";
import { listVerifiedClinics } from "@/lib/clinics";

export const metadata = { title: "Nearby vet clinics — PawPoint" };
export const dynamic = "force-dynamic"; // open/closed depends on the current time

export default async function Clinics() {
  const clinics = await listVerifiedClinics();
  return (
    <div className="pg-clinics">
      <SiteHeader active="clinics" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <div className="page-top">
          <h1 className="display">Nearby vet clinics</h1>
          <p>Every clinic here is verified by our team. Open clinics are shown first. Are you a clinic? <Link href="/clinics/register" style={{ color: "var(--teal-dark)", fontWeight: 700 }}>Register yours</Link>.</p>
        </div>
        <ClinicFinder initial={clinics} />
      </div>
      <SiteFooter />
    </div>
  );
}
