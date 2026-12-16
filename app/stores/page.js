import Link from "next/link";
import "../styles/stores.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Img from "@/components/Img";
import ProductCard from "@/components/stores/ProductCard";
import { feed } from "@/lib/stores";
import { PRODUCT_CATEGORIES, STORE_TYPES } from "@/lib/storeMeta";

export const metadata = { title: "Pet stores & products — PawPoint" };
export const dynamic = "force-dynamic";

export default async function Stores({ searchParams }) {
  const sp = await searchParams;
  const category = PRODUCT_CATEGORIES[sp.cat] ? sp.cat : "";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const { products, stores } = await feed({ category, q });
  const href = (c) => `/stores?${new URLSearchParams({ ...(c ? { cat: c } : {}), ...(q ? { q } : {}) })}`;

  return (
    <div className="pg-stores">
      <SiteHeader active="stores" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <div className="page-top">
          <div>
            <h1 className="display">Pet stores &amp; products</h1>
            <p>Food, toys, health and grooming from verified local pet businesses.</p>
          </div>
          <Link className="cta" href="/stores/register">Open your store</Link>
        </div>

        <div className="bar">
          <form action="/stores">
            {category && <input type="hidden" name="cat" value={category} />}
            <input name="q" defaultValue={q} placeholder="Search products…" aria-label="Search products" />
            <button type="submit">Search</button>
          </form>
          <div className="chips">
            <Link className={`chip${!category ? " on" : ""}`} href={href("")}>All</Link>
            {Object.entries(PRODUCT_CATEGORIES).map(([k, v]) => <Link key={k} className={`chip${category === k ? " on" : ""}`} href={href(k)}>{v}</Link>)}
          </div>
        </div>

        {stores.length > 0 && (
          <div className="stores-row">
            {stores.map((s) => (
              <Link key={String(s._id)} className="st" href={`/stores/${s._id}`}>
                <div className="lg">{s.logoUrl ? <Img src={s.logoUrl} alt="" /> : s.name[0]}</div>
                <div><b>{s.name}</b><small>{STORE_TYPES[s.category]}</small></div>
              </Link>
            ))}
          </div>
        )}

        <div className="grid">
          {products.length === 0 && <div className="empty">{q || category ? "No products match your search." : "No products yet. Be the first — open your store and add your products."}</div>}
          {products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
