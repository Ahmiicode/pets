import Link from "next/link";
import "@/app/styles/admin.css";
import "@/app/styles/directory.css";
import { PawMark, IconGrid, IconCheckCircle, IconUsers, IconPinDot, IconChat, IconGear, IconPaw, IconSyringe } from "../icons";
import BackButton from "../BackButton";
import LogoutButton from "../LogoutButton";
import { connectDB } from "@/lib/db";
import Clinic from "@/models/Clinic";
import VetProfile from "@/models/VetProfile";
import ShopProfile from "@/models/ShopProfile";
import User from "@/models/User";
import Pet from "@/models/Pet";
import VaccinationRecord from "@/models/VaccinationRecord";

// Pending accounts that have actually submitted a profile (those are the ones an admin can act on).
const pendingProfiles = (role, Profile) =>
  User.aggregate([
    { $match: { role, approvalStatus: "pending" } },
    { $lookup: { from: Profile.collection.name, localField: "_id", foreignField: "user", as: "p" } },
    { $match: { "p.0": { $exists: true } } },
    { $count: "n" },
  ]).then((r) => r[0]?.n || 0);

export async function pendingCounts() {
  await connectDB();
  const [clinics, vaccinations, vets, shops, pets] = await Promise.all([
    Clinic.countDocuments({ status: "pending" }),
    VaccinationRecord.countDocuments({ status: "pending" }),
    pendingProfiles("vet", VetProfile),
    pendingProfiles("shop", ShopProfile),
    Pet.countDocuments({ listedForMatch: true, approvalStatus: "pending" }),
  ]);
  return { clinics, vaccinations, vets, shops, pets, total: clinics + vaccinations };
}

const NAV = [
  { group: "Overview", items: [{ key: "dashboard", href: "/admin", label: "Dashboard", Icon: IconGrid }] },
  {
    group: "Manage",
    items: [
      { key: "verification", href: "/admin/verification", label: "Verification queue", Icon: IconCheckCircle, count: "total" },
      { key: "vets", href: "/admin/vets", label: "Vets", Icon: IconPinDot, count: "vets" },
      { key: "shops", href: "/admin/shops", label: "Shops", Icon: IconPaw, count: "shops" },
      { key: "pets", href: "/admin/pets", label: "Find a Match", Icon: IconSyringe, count: "pets" },
      { key: "users", href: "/admin/users", label: "Users & pets", Icon: IconUsers },
      { key: "clinics", href: "/admin/clinics", label: "Clinics", Icon: IconPinDot },
      { key: "logs", href: "/admin/chat-logs", label: "Chatbot logs", Icon: IconChat },
    ],
  },
];

export default async function AdminShell({ active, back, children }) {
  const counts = await pendingCounts();
  return (
    <div className="pg-admin">
      <div className="shell">
        <aside className="side">
          <div className="logo">
            <div className="mark"><PawMark size={16} /></div>
            <div><div className="text">PawPoint</div><div className="tag">ADMIN</div></div>
          </div>
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="nav-grp">{g.group}</div>
              {g.items.map(({ key, href, label, Icon, count }) => (
                <Link key={key} className={`nav-link${active === key ? " active" : ""}`} href={href}>
                  <Icon size={16} />
                  {label}
                  {count && counts[count] > 0 && <span className="badge">{counts[count]}</span>}
                </Link>
              ))}
            </div>
          ))}
          <div className="nav-grp">System</div>
          <a className="nav-link" href="#"><IconGear size={16} />Settings</a>
          <LogoutButton className="nav-link">Log out</LogoutButton>
        </aside>
        <div style={{ flex: 1, minWidth: 0 }}>
          <nav className="m-nav" aria-label="Admin">
            {NAV.flatMap((g) => g.items).map(({ key, href, label, count }) => (
              <Link key={key} href={href} className={active === key ? "active" : ""}>{label}{count && counts[count] > 0 && <span className="badge">{counts[count]}</span>}</Link>
            ))}
            <LogoutButton className="">Log out</LogoutButton>
          </nav>
          <main className="main">
            {back && <div className="back-row"><BackButton fallback={back} /></div>}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
