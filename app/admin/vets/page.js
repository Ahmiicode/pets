import AdminShell from "@/components/admin/AdminShell";
import ApprovalButtons from "@/components/admin/ApprovalButtons";
import DocPreview from "@/components/directory/DocPreview";
import { ApprovalRow, StatusTabs, TableHead, Info, pickStatus } from "@/components/admin/ApprovalList";
import { connectDB } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { DAY_LABEL } from "@/lib/directoryMeta";
import User from "@/models/User";
import VetProfile from "@/models/VetProfile";

export const metadata = { title: "Vets — PawPoint Admin" };

export default async function AdminVets({ searchParams }) {
  const status = pickStatus((await searchParams).status);
  await connectDB();
  const [grouped, users] = await Promise.all([
    User.aggregate([{ $match: { role: "vet" } }, { $group: { _id: "$approvalStatus", n: { $sum: 1 } } }]),
    User.find({ role: "vet", ...(status === "all" ? {} : { approvalStatus: status }) }).sort({ createdAt: -1 }).limit(200).lean(),
  ]);
  const counts = Object.fromEntries(grouped.map((g) => [g._id, g.n]));
  const profiles = await VetProfile.find({ user: { $in: users.map((u) => u._id) } }).lean();
  const byUser = new Map(profiles.map((p) => [String(p.user), p]));

  return (
    <AdminShell active="vets" back="/admin">
      <div className="top-row"><div><h1 className="display">Vets</h1><div className="sub">Review each clinic&apos;s details, licence and registration before it goes public.</div></div></div>
      <StatusTabs base="/admin/vets" active={status} counts={counts} />
      <div className="ap-table">
        <TableHead cols={["Clinic / owner", "Signed up", "Status"]} />
        {users.length === 0 && <div className="q-empty">No {status === "all" ? "" : status} vet accounts.</div>}
        {users.map((u) => {
          const p = byUser.get(String(u._id));
          return (
            <ApprovalRow key={String(u._id)} title={p?.clinicName || u.name} sub={`${u.name} · ${u.email}${p ? "" : " · no profile submitted yet"}`} thumb={p?.photoUrl} when={timeAgo(u.createdAt)} status={u.approvalStatus || "pending"}
              actions={<ApprovalButtons type="vet" id={String(u._id)} status={u.approvalStatus || "pending"} canApprove={Boolean(p)} />}>
              {p ? (
                <>
                  <Info rows={[
                    ["Address", p.address], ["Phone", p.phone], ["WhatsApp", p.whatsappNumber],
                    ["Location", `${p.latitude}, ${p.longitude}`],
                    ["Hours", `${p.opensAt}–${p.closesAt}, closed ${p.closedDays.map((d) => DAY_LABEL[d]).join(", ") || "never"}`],
                    ["Specialties", p.specialties.join(", ")],
                    ["Email", u.email], ["Rating", p.reviewCount ? `${p.rating} (${p.reviewCount} reviews)` : ""],
                    ["Rejection reason", u.approvalStatus === "rejected" ? u.rejectionReason : ""],
                  ]} />
                  <div className="ap-docs">
                    <DocPreview url={p.licenseDocUrl} label="Clinic licence" />
                    <DocPreview url={p.registrationDocUrl} label="Vet registration" />
                  </div>
                </>
              ) : <p className="ap-none">This vet signed up but hasn&apos;t submitted clinic details yet.</p>}
            </ApprovalRow>
          );
        })}
      </div>
    </AdminShell>
  );
}
