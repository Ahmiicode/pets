import { notFound } from "next/navigation";
import "../../styles/misc.css";
import BackButton from "@/components/BackButton";
import CertActions from "@/components/CertActions";
import SiteHeader from "@/components/SiteHeader";
import Img from "@/components/Img";
import PrintOnLoad from "@/components/PrintOnLoad";
import { connectDB } from "@/lib/db";
import { vaccinationStatus } from "@/lib/vaccination";
import { formatDate, isObjectId } from "@/lib/format";
import Pet from "@/models/Pet";
import User from "@/models/User";
import VaccinationRecord from "@/models/VaccinationRecord";

export const metadata = { title: "Vaccination verification — PawPoint", robots: { index: false } };

// Public page opened by scanning a pet's QR code. Shows VERIFIED records only — pending or
// rejected submissions are never exposed here.
export default async function Verify({ params, searchParams }) {
  const { petId } = await params;
  if (!isObjectId(petId)) notFound();
  await connectDB();
  const pet = await Pet.findById(petId).lean();
  if (!pet) notFound();
  const [owner, all] = await Promise.all([
    User.findById(pet.ownerId).select("name").lean(),
    VaccinationRecord.find({ petId }).sort({ dateGiven: -1 }).lean(),
  ]);
  const verified = all.filter((r) => r.status === "verified");
  const status = vaccinationStatus(verified);
  const msg = {
    ok: "Vaccinations verified & up to date",
    overdue: "Verified, but a vaccination is overdue",
    none: "No verified vaccination records",
    pending: "No verified vaccination records",
  }[status.key];
  const now = new Date();
  const print = (await searchParams).print === "1";

  return (
    <div className="pg-verify">
      {print && <PrintOnLoad />}
      <SiteHeader variant="logo" />
      <div className="wrap back-row"><BackButton fallback="/" /></div>
      <div className="v-wrap">
        <div className="v-card">
          <div className="v-photo">{pet.photoUrl && <Img src={pet.photoUrl} alt={pet.name} />}</div>
          <div className="v-body">
            <div className="v-k">PawPoint vaccination certificate</div>
            <h1 className="display">{pet.name}</h1>
            <div className="v-sub">{[pet.species, pet.breed, pet.age].filter(Boolean).join(" · ")}{owner ? ` · Owner: ${owner.name.split(" ")[0]}` : ""}</div>
            <div className={`v-status ${status.key}`}>{msg}</div>
            {verified.map((r) => {
              const overdue = r.nextDueDate && new Date(r.nextDueDate) < now;
              return (
                <div className="v-row" key={String(r._id)}>
                  <div><div className="vn">{r.vaccineName}</div><div className="vd">Given {formatDate(r.dateGiven)}</div></div>
                  <div className="due" style={{ color: overdue ? "#C0493A" : "var(--sub)" }}>{r.nextDueDate ? `${overdue ? "Overdue since" : "Next due"} ${formatDate(r.nextDueDate)}` : "No booster listed"}</div>
                </div>
              );
            })}
            <CertActions />
            <div className="v-foot">Checked {formatDate(now)}. Only records approved by PawPoint reviewers are listed here.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
