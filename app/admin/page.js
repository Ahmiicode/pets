import Link from "next/link";
import AdminShell, { pendingCounts } from "@/components/admin/AdminShell";
import Img from "@/components/Img";
import { IconCheckCircle, IconSyringe, IconChat, IconUserSolo } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { timeAgo, joinedLabel, initials } from "@/lib/format";
import { vaccinationStatus } from "@/lib/vaccination";
import User from "@/models/User";
import Pet from "@/models/Pet";
import Clinic from "@/models/Clinic";
import VaccinationRecord from "@/models/VaccinationRecord";
import ChatLog from "@/models/ChatLog";

const nf = new Intl.NumberFormat("en-US");

export default async function AdminDashboard() {
  const admin = await requireAdmin();
  await connectDB();
  const now = new Date();
  const week = new Date(now - 7 * 864e5);
  const startToday = new Date(now); startToday.setHours(0, 0, 0, 0);
  const startYesterday = new Date(startToday - 864e5);

  // Everything fires at once: Atlas costs ~75ms per round-trip, so waterfalls are what make this page slow.
  const recentRows = (async () => {
    const users = await User.find({ role: "pet_owner" }).sort({ createdAt: -1 }).limit(4).lean();
    return Promise.all(users.map(async (u) => {
      const pet = await Pet.findOne({ ownerId: u._id }).sort({ createdAt: -1 }).lean();
      const recs = pet ? await VaccinationRecord.find({ petId: pet._id }).lean() : [];
      return { u, pet, status: pet ? vaccinationStatus(recs) : null };
    }));
  })();

  const [[pets, petsWeek, clinics, clinicsWeek, pending, chatsToday, chatsYesterday], rows, [vClinics, vRecs, emerg, newPets]] = await Promise.all([
    Promise.all([
      Pet.countDocuments(),
      Pet.countDocuments({ createdAt: { $gte: week } }),
      Clinic.countDocuments({ status: "verified" }),
      Clinic.countDocuments({ status: "verified", createdAt: { $gte: week } }),
      pendingCounts(),
      ChatLog.countDocuments({ createdAt: { $gte: startToday } }),
      ChatLog.countDocuments({ createdAt: { $gte: startYesterday, $lt: startToday } }),
    ]),
    recentRows,
    Promise.all([
      Clinic.find({ status: "verified", reviewedAt: { $exists: true } }).sort({ reviewedAt: -1 }).limit(3).lean(),
      VaccinationRecord.find().sort({ createdAt: -1 }).limit(3).populate({ path: "petId", select: "name ownerId", populate: { path: "ownerId", select: "name" } }).lean(),
      ChatLog.find({ severity: "emergency" }).sort({ updatedAt: -1 }).limit(2).lean(),
      Pet.find().sort({ createdAt: -1 }).limit(3).populate("ownerId", "name").lean(),
    ]),
  ]);

  const feed = [
    ...vClinics.map((c) => ({ at: c.reviewedAt, text: `${c.name} verified & approved`, tone: "mint", icon: <IconCheckCircle size={15} color="#2E6B4F" sw={2.2} /> })),
    ...vRecs.filter((r) => r.petId).map((r) => ({ at: r.createdAt, text: `${r.petId.ownerId?.name || "An owner"} submitted a ${r.vaccineName} certificate`, tone: "butter", icon: <IconSyringe size={15} color="#A8762E" sw={2.2} /> })),
    ...emerg.map((c) => ({ at: c.updatedAt, text: "AI flagged an emergency chat for review", tone: "rose", icon: <IconChat size={15} color="#C0493A" sw={2.2} /> })),
    ...newPets.map((p) => ({ at: p.createdAt, text: `${p.ownerId?.name || "An owner"} added a new pet profile`, tone: "sky", icon: <IconUserSolo size={15} color="#2F6F8A" sw={2.2} /> })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);

  const allPending = pending.total + pending.vets + pending.shops + pending.pets;
  const todo = [
    [pending.vets, "vet", "/admin/vets?status=pending"], [pending.shops, "shop", "/admin/shops?status=pending"],
    [pending.pets, "pet listing", "/admin/pets?status=pending"], [pending.clinics, "clinic", "/admin/verification?type=clinic"],
    [pending.vaccinations, "certificate", "/admin/verification?type=certificate"],
  ].filter(([n]) => n > 0);

  const first = admin.name.split(" ")[0];
  const hour = now.getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const chatDelta = chatsYesterday ? Math.round(((chatsToday - chatsYesterday) / chatsYesterday) * 100) : null;

  return (
    <AdminShell active="dashboard">
      <div className="top-row dash">
        <div>
          <h1 className="display">{greet}, {first}.</h1>
          <div className="sub">Here&apos;s what&apos;s happening across PawPoint today.</div>
        </div>
        <div className="admin-chip"><div className="av">{initials(admin.name)}</div><span>{first} &middot; Super admin</span></div>
      </div>

      <div className="stat-row">
        <div className="stat-card"><div className="lbl">Registered pets</div><div className="num">{nf.format(pets)}</div><div className="delta">{petsWeek ? `↑ ${nf.format(petsWeek)} this week` : "No new this week"}</div></div>
        <div className="stat-card"><div className="lbl">Partner clinics</div><div className="num">{nf.format(clinics)}</div><div className="delta">{clinicsWeek ? `↑ ${clinicsWeek} new` : "Verified clinics"}</div></div>
        <div className="stat-card"><div className="lbl">Pending verification</div><div className="num">{allPending}</div><div className="delta" style={{ color: allPending ? "var(--coral)" : undefined }}>{allPending ? "Needs review" : "All caught up"}</div></div>
        <div className="stat-card"><div className="lbl">AI chats today</div><div className="num">{nf.format(chatsToday)}</div><div className="delta">{chatDelta === null ? "vs yesterday: n/a" : `${chatDelta >= 0 ? "↑" : "↓"} ${Math.abs(chatDelta)}% vs yesterday`}</div></div>
      </div>

      {todo.length > 0 && (
        <div className="ap-todo">
          <b>Waiting for your review:</b>
          {todo.map(([n, label, href]) => <Link key={label} href={href}>{n} {label}{n > 1 ? "s" : ""}</Link>)}
        </div>
      )}

      <div className="two-col">
        <div className="panel">
          <div className="panel-head"><h3>Recent signups</h3><Link href="/admin/users">View all</Link></div>
          <table className="tbl-dash">
            <thead><tr><th>Owner</th><th>Pet</th><th>Joined</th><th>Status</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={4} style={{ color: "var(--sub)" }}>No owners yet.</td></tr>}
              {rows.map(({ u, pet, status }) => (
                <tr key={String(u._id)}>
                  <td><div className="person"><div className="pa">{pet?.photoUrl ? <Img src={pet.photoUrl} alt="" /> : initials(u.name)}</div><div><div className="pn">{u.name}</div><div className="pb">{pet ? `${pet.name} · ${pet.breed || pet.species}` : "No pet yet"}</div></div></div></td>
                  <td>{pet?.species || "—"}</td>
                  <td>{joinedLabel(u.createdAt)}</td>
                  <td>{status ? <span className={`status ${status.pill}`}>{status.key === "ok" ? "Verified" : status.label}</span> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Activity</h3></div>
          <div className="act-list">
            {feed.length === 0 && <div style={{ color: "var(--sub)", fontSize: 13 }}>No activity yet.</div>}
            {feed.map((a, i) => (
              <div className="act-item" key={i}>
                <div className="ai" style={{ background: `var(--card-${a.tone})` }}>{a.icon}</div>
                <div><div className="at">{a.text}</div><div className="atime">{timeAgo(a.at)}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
