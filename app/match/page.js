import Link from "next/link";
import "../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Img from "@/components/Img";
import MessageButton from "@/components/messages/MessageButton";
import { getCurrentUser } from "@/lib/auth";
import { listMatches } from "@/lib/directory";
import { MATCH_TYPES } from "@/lib/directoryMeta";
import { SPECIES } from "@/models/Pet";

export const metadata = { title: "Find a Match — PawPoint" };
export const dynamic = "force-dynamic";

export default async function Match({ searchParams }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const species = SPECIES.includes(sp.species) ? sp.species : "";
  const type = ["breeding", "playdate"].includes(sp.type) ? sp.type : "";
  const [pets, me] = await Promise.all([listMatches({ q, species, matchType: type }), getCurrentUser()]); // approved listings only, filtered in the query
  const href = (o) => `/match?${new URLSearchParams(Object.fromEntries(Object.entries({ q, species, type, ...o }).filter(([, v]) => v)))}`;
  return (
    <div className="pg-dir">
      <SiteHeader active="match" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <div className="dr-head row">
          <div><h1 className="display">Find a Match</h1><p>Breeding partners and playdates, listed by owners and reviewed by our team before they appear.</p></div>
          <Link className="dr-cta" href="/dashboard">List your pet</Link>
        </div>
        <form className="dr-filter" action="/match">
          {species && <input type="hidden" name="species" value={species} />}
          {type && <input type="hidden" name="type" value={type} />}
          <input name="q" defaultValue={q} placeholder="Search name, breed or area…" aria-label="Search" />
          <button type="submit">Search</button>
        </form>
        <div className="dr-chipbar">
          <Link className={`dr-chip${!species ? " on" : ""}`} href={href({ species: "" })}>All pets</Link>
          {SPECIES.map((s) => <Link key={s} className={`dr-chip${species === s ? " on" : ""}`} href={href({ species: s })}>{s}</Link>)}
          <span className="dr-sep" />
          <Link className={`dr-chip${!type ? " on" : ""}`} href={href({ type: "" })}>Any</Link>
          <Link className={`dr-chip${type === "breeding" ? " on" : ""}`} href={href({ type: "breeding" })}>Breeding</Link>
          <Link className={`dr-chip${type === "playdate" ? " on" : ""}`} href={href({ type: "playdate" })}>Playdate</Link>
        </div>
        <div className="dr-grid">
          {pets.length === 0 && <div className="dr-empty">{q || species || type ? "No pets match your filters." : "No approved listings yet. List your pet from your dashboard — it appears here once approved."}</div>}
          {pets.map((p) => (
            <article className="dr-card" key={p.id}>
              <Link className="dr-photo" href={`/match/${p.id}`} aria-label={p.name}>{p.photoUrl ? <Img src={p.photoUrl} alt={p.name} loading="lazy" /> : <span className="dr-ph">{p.name[0]}</span>}</Link>
              <div className="dr-body">
                <div className="dr-top"><span className="dr-tag">{MATCH_TYPES[p.matchType] || "Match"}</span></div>
                <h3 className="dr-name"><Link href={`/match/${p.id}`}>{p.name}</Link></h3>
                <p className="dr-meta">{[p.species, p.breed, p.age].filter(Boolean).join(" · ")}</p>
                {p.location && <p className="dr-meta">{p.location}</p>}
                {p.owner && <p className="dr-meta">Listed by {p.owner}</p>}
                <div className="dr-actions">
                  <Link className="dr-view" href={`/match/${p.id}`}>View</Link>
                  {me?.role !== "vet" && me?.role !== "shop" && me?.role !== "admin" && (
                    <MessageButton compact contextType="pet_match" contextRef={p.id} toUserId={p.ownerId} name={p.owner || p.name} loggedIn={Boolean(me)} isOwn={me?.id === p.ownerId} />
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
