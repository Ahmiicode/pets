import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import Img from "@/components/Img";
import DeleteButton from "@/components/DeleteButton";
import { connectDB } from "@/lib/db";
import { openLabel } from "@/lib/clinics";
import { timeAgo } from "@/lib/format";
import Clinic from "@/models/Clinic";

export const metadata = { title: "Clinics — PawPoint Admin" };

export default async function AdminClinics() {
  await connectDB();
  const clinics = await Clinic.find().sort({ createdAt: -1 }).lean();
  const verified = clinics.filter((c) => c.status === "verified").length;

  return (
    <AdminShell active="clinics" back="/admin">
      <div className="top-row">
        <div>
          <h1 className="display">Clinics</h1>
          <div className="sub">{verified} partner clinics across the network.</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link className="add-btn" href="/admin/clinics/new" style={{ background: "#fff", color: "var(--ink)", border: "1px solid var(--line)" }}>+ Add clinic</Link>
          <Link className="add-btn" href="/admin/verification?type=clinic">+ Review new</Link>
        </div>
      </div>

      <div className="clinic-grid">
        {clinics.length === 0 && <div className="q-empty" style={{ gridColumn: "1 / -1" }}>No clinics yet. Add one or run the seed script.</div>}
        {clinics.map((c) => (
          <div className="c-card" key={String(c._id)}>
            <div className="photo">{c.photoUrl && <Img src={c.photoUrl} alt={c.name} />}</div>
            <div className="body">
              <div className="name">{c.name}</div>
              <div className="addr">{c.address}</div>
              <div className="row">
                <span>{c.status === "pending" ? `Submitted ${timeAgo(c.createdAt)}` : c.status === "rejected" ? "Rejected" : openLabel(c)}</span>
                <span className={`status ${c.status === "verified" ? "ok" : c.status === "pending" ? "pending" : "bad"}`}>{c.status[0].toUpperCase() + c.status.slice(1)}</span>
              </div>
              {c.status === "rejected" && c.rejectionReason && <div className="reason">Reason: {c.rejectionReason}</div>}
              <div className="card-acts"><DeleteButton url={`/api/clinics/${c._id}`} confirmText={`Delete "${c.name}"? It will be removed from the map. This can't be undone.`} /></div>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
