import Link from "next/link";
import NearbyStrip from "./NearbyStrip";
import { listVets, listShops } from "@/lib/directory";

// Two homepage strips. Only approved & verified profiles ever reach this component (see lib/directory.js).
export default async function HomeDirectory() {
  const [vets, shops] = await Promise.all([listVets({ limit: 12 }), listShops({ limit: 12 })]);
  const block = (kind, items, title, sub, all, join) => (
    <section className="dr-home">
      <div className="wrap">
        <div className="dr-home-head">
          <div><div className="kicker">{sub}</div><h2 className="display">{title}</h2></div>
          <Link className="dr-all" href={all}>See all</Link>
        </div>
        {items.length > 0
          ? <NearbyStrip items={items} kind={kind} />
          : <div className="dr-empty">Nobody is verified here yet. <Link href={join.href} style={{ color: "var(--teal-dark)", fontWeight: 700 }}>{join.label}</Link></div>}
      </div>
    </section>
  );
  return (
    <>
      {block("vet", vets, "Verified Vets near you", "Licence & registration checked", "/vets", { href: "/signup?role=vet", label: "Are you a vet? Join PawPoint." })}
      {block("shop", shops, "Trusted Shops near you", "Licensed local pet shops", "/shops", { href: "/signup?role=shop", label: "Own a pet shop? Join PawPoint." })}
    </>
  );
}
