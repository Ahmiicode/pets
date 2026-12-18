import "../../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import VetForm from "@/components/onboarding/VetForm";
import StatusBanner from "@/components/onboarding/StatusBanner";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { homeFor } from "@/lib/roles";
import VetProfile from "@/models/VetProfile";

export const metadata = { title: "Your clinic — PawPoint" };
export const dynamic = "force-dynamic";

export default async function VetOnboarding() {
  const user = await requireUser();
  if (user.role !== "vet") redirect(homeFor(user.role));
  await connectDB();
  const p = await VetProfile.findOne({ user: user.id }).lean();
  const initial = p && {
    clinicName: p.clinicName, phone: p.phone, whatsappNumber: p.whatsappNumber, address: p.address,
    latitude: p.latitude, longitude: p.longitude, opensAt: p.opensAt, closesAt: p.closesAt,
    closedDays: p.closedDays, specialties: p.specialties, photoUrl: p.photoUrl,
    licenseDocUrl: p.licenseDocUrl, registrationDocUrl: p.registrationDocUrl,
  };
  return (
    <div className="pg-dir">
      <SiteHeader />
      <div className="wrap ob-wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <div className="dr-head">
          <h1 className="display">{p ? p.clinicName : "Set up your clinic"}</h1>
          <p>Hi {user.name.split(" ")[0]} &mdash; this is your clinic dashboard. Pet owners see your profile once it&apos;s approved.</p>
        </div>
        <StatusBanner kind="vet" status={user.approvalStatus} hasProfile={Boolean(p)} reason={user.rejectionReason} publicHref={p ? `/vets/${p._id}` : "/vets"} />
        <VetForm initial={initial} submitted={Boolean(p)} />
      </div>
    </div>
  );
}
