import { notFound } from "next/navigation";
import "../../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Img from "@/components/Img";
import Stars from "@/components/directory/Stars";
import VerifiedBadge from "@/components/directory/VerifiedBadge";
import WhatsAppButton from "@/components/directory/WhatsAppButton";
import Reviews from "@/components/directory/Reviews";
import MessageButton from "@/components/messages/MessageButton";
import { getCurrentUser } from "@/lib/auth";
import { getPublic } from "@/lib/directory";
import { DAY_LABEL, WEEK } from "@/lib/directoryMeta";
import VetProfile from "@/models/VetProfile";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const v = await getPublic("vet", (await params).id);
  return { title: v ? `${v.name} — PawPoint` : "Vet — PawPoint" };
}

export default async function VetPage({ params }) {
  const id = (await params).id;
  const vet = await getPublic("vet", id); // null unless approved + verified
  if (!vet) notFound();
  const [me, owner] = await Promise.all([getCurrentUser(), VetProfile.findById(id).select("user").lean()]);
  const open = WEEK.filter((d) => !vet.closedDays.includes(d));
  return (
    <div className="pg-dir">
      <SiteHeader active="vets" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/vets" /></div>
        <div className="dr-detail">
          <div className="dr-detail-photo">{vet.photoUrl ? <Img src={vet.photoUrl} alt={vet.name} /> : <span className="dr-ph">{vet.name[0]}</span>}</div>
          <div className="dr-detail-info">
            <VerifiedBadge />
            <h1 className="display">{vet.name}</h1>
            <Stars value={vet.rating} count={vet.reviewCount} size={17} />
            <p className="dr-line">{vet.address}</p>
            <p className="dr-line"><b className={vet.open ? "dr-open" : "dr-closed"}>{vet.openLabel}</b> &middot; {vet.opensAt}&ndash;{vet.closesAt}, {open.map((d) => DAY_LABEL[d]).join(", ") || "never"}</p>
            {vet.specialties.length > 0 && <div className="dr-chips">{vet.specialties.map((s) => <span key={s}>{s}</span>)}</div>}
            <div className="dr-actions big">
              <MessageButton contextType="vet" contextRef={vet.id} toUserId={String(owner?.user)} name={vet.name} loggedIn={Boolean(me)} isOwn={me?.id === String(owner?.user)} />
              <WhatsAppButton number={vet.whatsappNumber} text={`Hi ${vet.name}, I found you on PawPoint.`} />
              {vet.phone && <a className="dr-view" href={`tel:${vet.phone}`}>Call {vet.phone}</a>}
              <a className="dr-view" href={`https://www.openstreetmap.org/?mlat=${vet.lat}&mlon=${vet.lng}#map=16/${vet.lat}/${vet.lng}`} target="_blank" rel="noopener noreferrer">Directions</a>
            </div>
          </div>
        </div>
        <Reviews type="vet" item={vet} me={me} ownerId={owner?.user} />
      </div>
      <SiteFooter />
    </div>
  );
}
