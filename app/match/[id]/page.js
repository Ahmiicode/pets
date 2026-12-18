import { notFound } from "next/navigation";
import "../../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Img from "@/components/Img";
import MessageButton from "@/components/messages/MessageButton";
import { getCurrentUser } from "@/lib/auth";
import { getMatch } from "@/lib/directory";
import { MATCH_TYPES } from "@/lib/directoryMeta";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const p = await getMatch((await params).id);
  return { title: p ? `${p.name} — Find a Match` : "Find a Match — PawPoint" };
}

export default async function MatchPet({ params }) {
  const pet = await getMatch((await params).id); // approved listings only
  if (!pet) notFound();
  const me = await getCurrentUser();
  return (
    <div className="pg-dir">
      <SiteHeader active="match" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/match" /></div>
        <div className="dr-detail">
          <div className="dr-detail-photo">{pet.photoUrl ? <Img src={pet.photoUrl} alt={pet.name} /> : <span className="dr-ph">{pet.name[0]}</span>}</div>
          <div className="dr-detail-info">
            <span className="dr-tag" style={{ width: "fit-content" }}>{MATCH_TYPES[pet.matchType] || "Match"}</span>
            <h1 className="display">{pet.name}</h1>
            <p className="dr-line">{[pet.species, pet.breed, pet.age, pet.weight].filter(Boolean).join(" · ")}</p>
            {pet.location && <p className="dr-line">{pet.location}</p>}
            {pet.notes && <p className="dr-line">{pet.notes}</p>}
            {pet.owner && <p className="dr-line">Listed by {pet.owner}</p>}
            <div className="dr-actions big">
              <MessageButton contextType="pet_match" contextRef={pet.id} toUserId={pet.ownerId} name={pet.owner || pet.name} loggedIn={Boolean(me)} isOwn={me?.id === pet.ownerId} />
            </div>
            {me && me.role !== "pet_owner" && <p className="dr-line" style={{ fontSize: 12 }}>Only pet owner accounts can message about pet listings.</p>}
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
