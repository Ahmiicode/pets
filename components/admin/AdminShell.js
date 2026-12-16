import Link from "next/link";
import "@/app/styles/admin.css";
import { PawMark, IconGrid, IconCheckCircle, IconUsers, IconPinDot, IconChat, IconGear, IconPaw } from "../icons";
import BackButton from "../BackButton";
import LogoutButton from "../LogoutButton";
import { connectDB } from "@/lib/db";
import Clinic from "@/models/Clinic";
import Store from "@/models/Store";
import VaccinationRecord from "@/models/VaccinationRecord";

export async function pendingCounts() {
  await connectDB();
  const [clinics, stores, vaccinations] = await Promise.all([
    Clinic.countDocuments({ status: "pending" }),
    Store.countDocuments({ status: "pending" }),
    VaccinationRecord.countDocuments({ status: "pending" }),
  ]);
  return { clinics, stores, vaccinations, total: clinics + stores + vaccinations };
}

const NAV = [
  { group: "Overview", items: [{ key: "dashboard", href: "/admin", label: "Dashboard", Icon: IconGrid }] },
  {
    group: "Manage",
    items: [
      { key: "verification", href: "/admin/verification", label: "Verification queue", Icon: IconCheckCircle, badge: true },
      { key: "users", href: "/admin/users", label: "Users & pets", Icon: IconUsers },
      { key: "clinics", href: "/admin/clinics", label: "Clinics", Icon: IconPinDot },
      { key: "stores", href: "/admin/stores", label: "Stores", Icon: IconPaw },
      { key: "logs", href: "/admin/chat-logs", label: "Chatbot logs", Icon: IconChat },
    ],
  },
];

export default async function AdminShell({ active, back, children }) {
  const { total } = await pendingCounts();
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
              {g.items.map(({ key, href, label, Icon, badge }) => (
                <Link key={key} className={`nav-link${active === key ? " active" : ""}`} href={href}>
                  <Icon size={16} />
                  {label}
                  {badge && total > 0 && <span className="badge">{total}</span>}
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
            {NAV.flatMap((g) => g.items).map(({ key, href, label, badge }) => (
              <Link key={key} href={href} className={active === key ? "active" : ""}>{label}{badge && total > 0 && <span className="badge">{total}</span>}</Link>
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
