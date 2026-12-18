import Link from "next/link";
import Img from "../Img";
import Stars from "./Stars";
import VerifiedBadge from "./VerifiedBadge";
import WhatsAppButton from "./WhatsAppButton";
import { fmtKm } from "@/lib/geo";

// One vet or shop card. `distanceKm` is filled in by NearbyStrip once the visitor shares their location.
export default function DirCard({ item, kind, distanceKm, compact = false }) {
  const href = `/${kind === "vet" ? "vets" : "shops"}/${item.id}`;
  return (
    <article className="dr-card">
      <Link href={href} className="dr-photo" aria-label={item.name}>
        {item.photoUrl ? <Img src={item.photoUrl} alt="" loading="lazy" /> : <span className="dr-ph">{item.name[0]}</span>}
      </Link>
      <div className="dr-body">
        <div className="dr-top"><VerifiedBadge />{distanceKm != null && <span className="dr-dist">{fmtKm(distanceKm)} away</span>}</div>
        <h3 className="dr-name"><Link href={href}>{item.name}</Link></h3>
        <Stars value={item.rating} count={item.reviewCount} />
        <p className="dr-meta">{item.address}</p>
        {!compact && kind === "vet" && item.specialties?.length > 0 && (
          <div className="dr-chips">{item.specialties.slice(0, 3).map((s) => <span key={s}>{s}</span>)}</div>
        )}
        {!compact && kind === "shop" && <p className="dr-meta">{item.products.length} product{item.products.length === 1 ? "" : "s"}</p>}
        {!compact && (
          <div className="dr-actions">
            <Link className="dr-view" href={href}>View</Link>
            <WhatsAppButton number={item.whatsappNumber} compact />
          </div>
        )}
      </div>
    </article>
  );
}
