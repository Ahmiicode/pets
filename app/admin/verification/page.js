import AdminShell from "@/components/admin/AdminShell";
import ReviewButtons from "@/components/admin/ReviewButtons";
import Img from "@/components/Img";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { IMG } from "@/lib/images";
import Clinic from "@/models/Clinic";
import Store from "@/models/Store";
import VaccinationRecord from "@/models/VaccinationRecord";

export const metadata = { title: "Verification queue — PawPoint Admin" };

export default async function Verification({ searchParams }) {
  await connectDB();
  const filter = (await searchParams).type; // "clinic" | "certificate" | undefined
  const [clinics, stores, vaccs] = await Promise.all([
    Clinic.find({ status: "pending" }).sort({ createdAt: -1 }).lean(),
    Store.find({ status: "pending" }).sort({ createdAt: -1 }).lean(),
    VaccinationRecord.find({ status: "pending" }).sort({ createdAt: -1 }).populate({ path: "petId", select: "name species breed photoUrl ownerId", populate: { path: "ownerId", select: "name" } }).lean(),
  ]);

  const items = [
    ...clinics.map((c) => ({
      type: "clinic", id: String(c._id), at: c.createdAt, kind: "New clinic",
      title: c.name, sub: c.address, thumb: c.photoUrl || IMG.vetCat,
      meta: `${c.documentUrl ? "Submitted business license & vet registration" : "No documents attached"} · ${timeAgo(c.createdAt)}`,
      docs: c.documentUrl,
    })),
    ...stores.map((x) => ({
      type: "store", id: String(x._id), at: x.createdAt, kind: "New store",
      title: x.name, sub: x.address, thumb: x.logoUrl || IMG.dog,
      meta: `${x.description ? x.description.slice(0, 90) : "No description"} · ${timeAgo(x.createdAt)}`,
      docs: "",
    })),
    ...vaccs.filter((r) => r.petId).map((r) => ({
      type: "vaccination", id: String(r._id), at: r.createdAt, kind: "Vaccination certificate",
      title: `${r.petId.name}${r.petId.breed ? ` (${r.petId.breed})` : ""} — ${r.vaccineName}`,
      thumb: r.petId.photoUrl || IMG.dog,
      meta: `Submitted by ${r.petId.ownerId?.name || "owner"} · ${timeAgo(r.createdAt)}${r.certificateUrl ? "" : " · no certificate file"}`,
      docs: r.certificateUrl,
    })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at));

  const shown = items.filter((i) => !filter || i.type === (filter === "certificate" ? "vaccination" : filter));
  const count = (t) => items.filter((i) => i.type === t).length;
  const nClinic = count("clinic"), nStore = count("store"), nCert = count("vaccination");

  return (
    <AdminShell active="verification" back="/admin">
      <div className="top-row verif">
        <div>
          <h1 className="display">Verification queue</h1>
          <div className="sub">New clinics, stores and vaccination certificates waiting on review.</div>
        </div>
      </div>

      <div className="filter-row">
        <Link className={`filter${!filter ? " active" : ""}`} href="/admin/verification">All &middot; {items.length}</Link>
        <Link className={`filter${filter === "clinic" ? " active" : ""}`} href="/admin/verification?type=clinic">Clinics &middot; {nClinic}</Link>
        <Link className={`filter${filter === "store" ? " active" : ""}`} href="/admin/verification?type=store">Stores &middot; {nStore}</Link>
        <Link className={`filter${filter === "certificate" ? " active" : ""}`} href="/admin/verification?type=certificate">Certificates &middot; {nCert}</Link>
      </div>

      <div className="q-list">
        {shown.length === 0 && <div className="q-empty">Nothing waiting for review. Nice work.</div>}
        {shown.map((i) => (
          <div className="q-item" key={`${i.type}-${i.id}`}>
            <div className="thumb"><Img src={i.thumb} alt="" /></div>
            <div className="body">
              <div className="kind">{i.kind}</div>
              <div className="title">{i.title}{i.sub ? ` — ${i.sub}` : ""}</div>
              <div className="meta">{i.meta}</div>
            </div>
            <div className="q-actions">
              {i.docs ? <a className="btn-view" href={i.docs} target="_blank" rel="noreferrer">View docs</a> : <span className="btn-view off">View docs</span>}
              <ReviewButtons type={i.type} id={i.id} />
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
