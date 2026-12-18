import AdminShell from "@/components/admin/AdminShell";
import ApprovalButtons from "@/components/admin/ApprovalButtons";
import DocPreview from "@/components/directory/DocPreview";
import { ApprovalRow, StatusTabs, TableHead, Info, pickStatus } from "@/components/admin/ApprovalList";
import { connectDB } from "@/lib/db";
import { timeAgo } from "@/lib/format";
import { price } from "@/lib/directoryMeta";
import User from "@/models/User";
import ShopProfile from "@/models/ShopProfile";

export const metadata = { title: "Shops — PawPoint Admin" };

export default async function AdminShops({ searchParams }) {
  const status = pickStatus((await searchParams).status);
  await connectDB();
  const [grouped, users] = await Promise.all([
    User.aggregate([{ $match: { role: "shop" } }, { $group: { _id: "$approvalStatus", n: { $sum: 1 } } }]),
    User.find({ role: "shop", ...(status === "all" ? {} : { approvalStatus: status }) }).sort({ createdAt: -1 }).limit(200).lean(),
  ]);
  const counts = Object.fromEntries(grouped.map((g) => [g._id, g.n]));
  const profiles = await ShopProfile.find({ user: { $in: users.map((u) => u._id) } }).lean();
  const byUser = new Map(profiles.map((p) => [String(p.user), p]));

  return (
    <AdminShell active="shops" back="/admin">
      <div className="top-row"><div><h1 className="display">Shops</h1><div className="sub">Review each shop&apos;s details, licence and products before it goes public.</div></div></div>
      <StatusTabs base="/admin/shops" active={status} counts={counts} />
      <div className="ap-table">
        <TableHead cols={["Shop / owner", "Signed up", "Status"]} />
        {users.length === 0 && <div className="q-empty">No {status === "all" ? "" : status} shop accounts.</div>}
        {users.map((u) => {
          const p = byUser.get(String(u._id));
          return (
            <ApprovalRow key={String(u._id)} title={p?.shopName || u.name} sub={`${u.name} · ${u.email}${p ? "" : " · no profile submitted yet"}`} thumb={p?.photoUrl} when={timeAgo(u.createdAt)} status={u.approvalStatus || "pending"}
              actions={<ApprovalButtons type="shop" id={String(u._id)} status={u.approvalStatus || "pending"} canApprove={Boolean(p)} />}>
              {p ? (
                <>
                  <Info rows={[
                    ["Address", p.address], ["Phone", p.phone], ["WhatsApp", p.whatsappNumber],
                    ["Location", `${p.latitude}, ${p.longitude}`], ["Email", u.email],
                    ["Products", `${p.products.length} listed`], ["Rating", p.reviewCount ? `${p.rating} (${p.reviewCount} reviews)` : ""],
                    ["Rejection reason", u.approvalStatus === "rejected" ? u.rejectionReason : ""],
                  ]} />
                  {p.products.length > 0 && (
                    <ul className="ap-prods">{p.products.slice(0, 12).map((x) => <li key={String(x._id)}><span>{x.name}</span><b>{price(x.price)}</b></li>)}</ul>
                  )}
                  <div className="ap-docs"><DocPreview url={p.licenseDocUrl} label="Shop licence" /></div>
                </>
              ) : <p className="ap-none">This shop owner signed up but hasn&apos;t submitted shop details yet.</p>}
            </ApprovalRow>
          );
        })}
      </div>
    </AdminShell>
  );
}
