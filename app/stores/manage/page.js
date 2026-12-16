import Link from "next/link";
import "../../styles/stores.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import DeleteButton from "@/components/DeleteButton";
import ProductForm from "@/components/forms/ProductForm";
import ProductCard from "@/components/stores/ProductCard";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { isObjectId } from "@/lib/format";
import { STORE_TYPES } from "@/lib/storeMeta";
import Store from "@/models/Store";
import Product from "@/models/Product";

export const metadata = { title: "My stores — PawPoint" };

export default async function Manage({ searchParams }) {
  const user = await requireUser();
  const one = (await searchParams).store;
  await connectDB();
  // Admins can open any store via ?store=<id>; everyone else sees only their own.
  const filter = user.role === "admin" && isObjectId(one) ? { _id: one } : { ownerId: user.id };
  const stores = await Store.find(filter).sort({ createdAt: -1 }).lean();
  const products = await Product.find({ storeId: { $in: stores.map((s) => s._id) } }).sort({ createdAt: -1 }).lean();
  const back = user.role === "admin" ? "/admin/stores" : "/stores";

  return (
    <div className="pg-stores">
      <SiteHeader active="stores" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback={back} /></div>
        <div className="page-top">
          <div><h1 className="display">My stores</h1><p>Add products to your store and remove what you no longer sell.</p></div>
          <Link className="cta" href="/stores/register">+ New store</Link>
        </div>

        {stores.length === 0 && <div className="empty" style={{ marginBottom: 60 }}>You haven&apos;t opened a store yet. <Link href="/stores/register" style={{ color: "var(--teal-dark)", fontWeight: 700 }}>Open one</Link>.</div>}

        {stores.map((s) => {
          const mine = products.filter((p) => String(p.storeId) === String(s._id)).map((p) => ({ ...p, id: String(p._id) }));
          const tone = s.status === "verified" ? "ok" : s.status === "pending" ? "pending" : "bad";
          return (
            <section className="m-store" key={String(s._id)}>
              <div className="m-head">
                <div>
                  <h2 style={{ display: "inline" }}>{s.name}</h2>
                  <span className={`pill ${tone}`}>{s.status[0].toUpperCase() + s.status.slice(1)}</span>
                  <div style={{ fontSize: 12.5, color: "var(--sub)", marginTop: 4 }}>{STORE_TYPES[s.category]}{s.address ? ` · ${s.address}` : ""}</div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  {s.status === "verified" && <Link className="cta ghost" href={`/stores/${s._id}`}>View store</Link>}
                  <DeleteButton url={`/api/stores/${s._id}`} label="Delete store" confirmText={`Delete "${s.name}" and all its products? This can't be undone.`} />
                </div>
              </div>
              {s.status === "pending" && <div className="form-ok" style={{ background: "var(--card-butter)", color: "#A8762E" }}>Waiting for review. You can add products now; they go live once the store is approved.</div>}
              {s.status === "rejected" && <div className="form-error">Rejected{s.rejectionReason ? `: ${s.rejectionReason}` : "."}</div>}
              {mine.length > 0 && <div className="m-grid">{mine.map((p) => <ProductCard key={p.id} p={p} manage />)}</div>}
              <ProductForm storeId={String(s._id)} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
