import { notFound } from "next/navigation";
import "../../styles/stores.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Img from "@/components/Img";
import ProductCard from "@/components/stores/ProductCard";
import { connectDB } from "@/lib/db";
import { isObjectId } from "@/lib/format";
import { feed } from "@/lib/stores";
import { STORE_TYPES } from "@/lib/storeMeta";
import Store from "@/models/Store";

export const dynamic = "force-dynamic";

async function load(id) {
  if (!isObjectId(id)) return null;
  await connectDB();
  return Store.findOne({ _id: id, status: "verified" }).lean();
}

export async function generateMetadata({ params }) {
  const s = await load((await params).id);
  return { title: s ? `${s.name} — PawPoint` : "Store — PawPoint" };
}

export default async function StorePage({ params }) {
  const id = (await params).id;
  const store = await load(id);
  if (!store) notFound();
  const { products } = await feed({ storeId: id });

  return (
    <div className="pg-stores">
      <SiteHeader active="stores" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/stores" /></div>
        <div className="s-head">
          <div className="lg">{store.logoUrl && <Img src={store.logoUrl} alt={store.name} />}</div>
          <div>
            <h1 className="display">{store.name}</h1>
            <p>{STORE_TYPES[store.category]}{store.address ? ` · ${store.address}` : ""}</p>
            {store.description && <p style={{ marginTop: 6 }}>{store.description}</p>}
            {store.phone && <p style={{ marginTop: 6 }}><a href={`tel:${store.phone}`} style={{ color: "var(--teal-dark)", fontWeight: 700 }}>{store.phone}</a></p>}
          </div>
        </div>
        <div className="grid">
          {products.length === 0 && <div className="empty">This store hasn&apos;t added any products yet.</div>}
          {products.map((p) => <ProductCard key={p.id} p={{ ...p, store: undefined }} />)}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
