import Img from "@/components/Img";
import AdminShell from "@/components/admin/AdminShell";
import ApprovalButtons from "@/components/admin/ApprovalButtons";
import { ApprovalRow, StatusTabs, TableHead, Info, pickStatus } from "@/components/admin/ApprovalList";
import { connectDB } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { MATCH_TYPES } from "@/lib/directoryMeta";
import Pet from "@/models/Pet";

export const metadata = { title: "Find a Match — PawPoint Admin" };

export default async function AdminPets({ searchParams }) {
  const status = pickStatus((await searchParams).status);
  await connectDB();
  const base = { listedForMatch: true };
  const [grouped, pets] = await Promise.all([
    Pet.aggregate([{ $match: base }, { $group: { _id: "$approvalStatus", n: { $sum: 1 } } }]),
    Pet.find({ ...base, ...(status === "all" ? {} : { approvalStatus: status }) }).sort({ updatedAt: -1 }).limit(200).populate("ownerId", "name email").lean(),
  ]);
  const counts = Object.fromEntries(grouped.map((g) => [g._id, g.n]));

  return (
    <AdminShell active="pets" back="/admin">
      <div className="top-row"><div><h1 className="display">Find a Match</h1><div className="sub">Pets whose owners listed them for breeding or playdates. Only approved ones appear publicly.</div></div></div>
      <StatusTabs base="/admin/pets" active={status} counts={counts} />
      <div className="ap-table">
        <TableHead cols={["Pet / owner", "Updated", "Status"]} />
        {pets.length === 0 && <div className="q-empty">No {status === "all" ? "" : status} listings.</div>}
        {pets.map((p) => {
          const st = p.approvalStatus || "pending";
          return (
            <ApprovalRow key={String(p._id)} title={p.name} sub={`${[p.species, p.breed].filter(Boolean).join(" · ")} · ${p.ownerId?.name || "Unknown owner"}`} thumb={p.photoUrl} when={timeAgo(p.updatedAt)} status={st}
              actions={<ApprovalButtons type="pet" id={String(p._id)} status={st} />}>
              <Info rows={[
                ["Looking for", MATCH_TYPES[p.matchType] || "Breeding & playdate"], ["Location", p.location],
                ["Age", p.age], ["Weight", p.weight], ["Owner", p.ownerId ? `${p.ownerId.name} · ${p.ownerId.email}` : ""],
                ["Notes", p.notes], ["Rejection reason", st === "rejected" ? p.rejectionReason : ""],
              ]} />
              {p.photoUrl && <div className="ap-docs"><div className="ap-doc"><div className="ap-doc-l">Photo</div><Img src={p.photoUrl} alt={p.name} loading="lazy" /></div></div>}
            </ApprovalRow>
          );
        })}
      </div>
    </AdminShell>
  );
}
