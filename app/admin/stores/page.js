import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import ReviewButtons from "@/components/admin/ReviewButtons";
import DeleteButton from "@/components/DeleteButton";
import Img from "@/components/Img";
import { connectDB } from "@/lib/db";
import { STORE_TYPES } from "@/lib/storeMeta";
import { timeAgo } from "@/lib/format";
import Store from "@/models/Store";
import Product from "@/models/Product";

export const metadata = { title: "Stores — PawPoint Admin" };

export default async function AdminStores() {
  await connectDB();
  const [stores, counts] = await Promise.all([
    Store.find().sort({ createdAt: -1 }).lean(),
    Product.aggregate([{ $group: { _id: "$storeId", n: { $sum: 1 } } }]),
  ]);
  const n = new Map(counts.map((c) => [String(c._id), c.n]));
  const verified = stores.filter((s) => s.status === "verified").length;

  return (
    <AdminShell active="stores" back="/admin">
      <div className="top-row">
        <div>
          <h1 className="display">Stores</h1>
          <div className="sub">{verified} live stores. Approve new ones, add products, or remove a store.</div>
        </div>
        <Link className="add-btn" href="/admin/stores/new">+ Add store</Link>
      </div>

      <div className="clinic-grid">
        {stores.length === 0 && <div className="q-empty" style={{ gridColumn: "1 / -1" }}>No stores yet.</div>}
        {stores.map((s) => (
          <div className="c-card" key={String(s._id)}>
            <div className="photo">{s.logoUrl && <Img src={s.logoUrl} alt={s.name} />}</div>
            <div className="body">
              <div className="name">{s.name}</div>
              <div className="addr">{STORE_TYPES[s.category]}{s.address ? ` · ${s.address}` : ""}</div>
              <div className="row">
                <span>{n.get(String(s._id)) || 0} products · {timeAgo(s.createdAt)}</span>
                <span className={`status ${s.status === "verified" ? "ok" : s.status === "pending" ? "pending" : "bad"}`}>{s.status[0].toUpperCase() + s.status.slice(1)}</span>
              </div>
              {s.status === "rejected" && s.rejectionReason && <div className="reason">Reason: {s.rejectionReason}</div>}
              <div className="card-acts">
                {s.status === "pending" && <ReviewButtons type="store" id={String(s._id)} />}
                <Link className="btn-reject" href={`/stores/manage?store=${s._id}`}>Products</Link>
                <DeleteButton url={`/api/stores/${s._id}`} confirmText={`Delete "${s.name}" and all its products?`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
