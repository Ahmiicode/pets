import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import Img from "@/components/Img";
import { connectDB } from "@/lib/db";
import { joinedLabel, initials } from "@/lib/format";
import { vaccinationStatus } from "@/lib/vaccination";
import User from "@/models/User";
import Pet from "@/models/Pet";
import VaccinationRecord from "@/models/VaccinationRecord";

export const metadata = { title: "Users & pets — PawPoint Admin" };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default async function UsersPage({ searchParams }) {
  await connectDB();
  const q = ((await searchParams).q || "").trim().slice(0, 60);
  const total = await User.countDocuments({ role: "pet_owner" });

  let userFilter = { role: "pet_owner" };
  if (q) {
    const re = new RegExp(esc(q), "i");
    const petOwners = await Pet.find({ name: re }).distinct("ownerId");
    userFilter = { role: "pet_owner", $or: [{ name: re }, { email: re }, { _id: { $in: petOwners } }] };
  }
  const users = await User.find(userFilter).sort({ createdAt: -1 }).limit(100).lean();
  const pets = await Pet.find({ ownerId: { $in: users.map((u) => u._id) } }).lean();
  const records = await VaccinationRecord.find({ petId: { $in: pets.map((p) => p._id) } }).lean();

  const rows = [];
  for (const u of users) {
    const mine = pets.filter((p) => String(p.ownerId) === String(u._id));
    if (!mine.length) rows.push({ u, pet: null });
    for (const pet of mine) rows.push({ u, pet, status: vaccinationStatus(records.filter((r) => String(r.petId) === String(pet._id))) });
  }

  return (
    <AdminShell active="users" back="/admin">
      <div className="top-row users">
        <div>
          <h1 className="display">Users &amp; pets</h1>
          <div className="sub">{new Intl.NumberFormat("en-US").format(total)} registered pet owners.</div>
        </div>
        <form action="/admin/users"><input className="search" type="search" name="q" defaultValue={q} placeholder="Search owner or pet..." /></form>
      </div>

      <div className="panel tight">
        <table className="tbl-users">
          <thead><tr><th>Owner</th><th>Pet</th><th>Species</th><th>Vaccination</th><th>Email</th><th>Joined</th><th></th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} style={{ color: "var(--sub)" }}>No matches.</td></tr>}
            {rows.map(({ u, pet, status }, i) => (
              <tr key={`${u._id}-${pet?._id || i}`}>
                <td><div className="person"><div className="pa">{initials(u.name)}</div><div><div className="pn">{u.name}</div><div className="pe">{u.email}</div></div></div></td>
                <td>{pet ? <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>{pet.photoUrl && <span className="pa" style={{ width: 24, height: 24, borderRadius: "50%", overflow: "hidden", display: "inline-block" }}><Img src={pet.photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>}{pet.name}</span> : "—"}</td>
                <td>{pet?.species || "—"}</td>
                <td>{status ? <span className={`status ${status.pill}`}>{status.label}</span> : "—"}</td>
                <td><span className={`status ${u.emailVerified ? "ok" : "pending"}`}>{u.emailVerified ? "Verified" : "Unverified"}</span></td>
                <td>{joinedLabel(u.createdAt)}</td>
                <td className="row-actions">{pet && (status.key === "pending" ? <Link href="/admin/verification">Review</Link> : <Link href={`/verify/${pet._id}`}>View</Link>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
