import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import "../styles/dash.css";
import Logo from "@/components/Logo";
import Img from "@/components/Img";
import LogoutButton from "@/components/LogoutButton";
import DeletePetButton from "@/components/DeletePetButton";
import VaccinationForm from "@/components/forms/VaccinationForm";
import { IconSyringe, IconPinDot, IconChat, IconClockSolo, IconUser, IconMenu, IconQR, IconPin } from "@/components/icons";
import { requireOwner } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getOrigin } from "@/lib/origin";
import { getReminders } from "@/lib/reminders";
import { vaccinationStatus } from "@/lib/vaccination";
import { dueLabel, formatDate, isObjectId, initials } from "@/lib/format";
import Pet from "@/models/Pet";
import VaccinationRecord from "@/models/VaccinationRecord";

export const metadata = { title: "Pet dashboard — PawPoint" };

const STATUS_COPY = {
  ok: "Vaccinations up to date",
  overdue: "A vaccination is overdue",
  pending: "Vaccination records pending review",
  none: "No vaccination records yet",
};

export default async function Dashboard({ searchParams }) {
  const user = await requireOwner();
  await connectDB();
  const pets = await Pet.find({ ownerId: user.id }).sort({ createdAt: 1 }).lean();
  if (!pets.length) redirect("/profile/new");

  const wanted = (await searchParams).pet;
  const pet = (isObjectId(wanted) && pets.find((p) => String(p._id) === wanted)) || pets[0];
  const petId = String(pet._id);

  const [records, reminders, origin] = await Promise.all([
    VaccinationRecord.find({ petId: pet._id }).sort({ dateGiven: -1 }).lean(),
    getReminders(petId),
    getOrigin(),
  ]);
  const status = vaccinationStatus(records);
  const verified = records.filter((r) => r.status === "verified");
  const qr = await QRCode.toDataURL(`${origin}/verify/${petId}`, { margin: 1, width: 168, color: { dark: "#231F1C", light: "#0000" } });
  const first = user.name.split(" ")[0];
  const pillClass = status.key === "ok" ? "" : status.key === "overdue" ? " bad" : " warn";

  return (
    <div className="pg-dash">
      <header className="site-header">
        <div className="wrap">
          <Logo />
          <div className="hdr-right">
            <div className="avatar-chip">
              {pet.photoUrl ? <Img src={pet.photoUrl} alt="" /> : <div className="av-fallback">{initials(user.name)}</div>}
              <span>{first}&apos;s pets</span>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="banner wrap">
        <div className="bk">Pet profile</div>
        <h1 className="display">Welcome back, {pet.name}.</h1>
        {pets.length > 1 && (
          <div className="pet-tabs">
            {pets.map((p) => (
              <Link key={String(p._id)} className={`pet-tab${String(p._id) === petId ? " active" : ""}`} href={`/dashboard?pet=${p._id}`}>{p.name}</Link>
            ))}
          </div>
        )}
      </div>

      <div className="wrap grid">
        <div className="pet-card">
          <div className="photo">{pet.photoUrl && <Img src={pet.photoUrl} alt={pet.name} />}</div>
          <div className="info">
            <h2 className="display">{pet.name}</h2>
            <div className="breed">{[pet.breed, pet.age, pet.weight].filter(Boolean).join(" · ") || pet.species}</div>
            <div className="meta-row"><span>Owner</span><span>{user.name}</span></div>
            <div className="meta-row"><span>Species</span><span>{pet.species}</span></div>
            <div className="meta-row"><span>Notes</span><span>{pet.notes || "None on file"}</span></div>
            <div className={`status-pill${pillClass}`}><span className="dot"></span>{STATUS_COPY[status.key]}</div>
            <div className="pet-actions">
              <Link href={`/profile/${petId}/edit`}>Edit</Link>
              <DeletePetButton petId={petId} name={pet.name} />
            </div>
          </div>
        </div>

        <div className="col-right">
          <div className="card">
            <div className="card-head">
              <h3><span className="ci" style={{ background: "var(--card-butter)" }}><IconSyringe color="#A8762E" /></span>Vaccination certificate</h3>
              <Link href={`/verify/${petId}?print=1`}>Download PDF</Link>
            </div>
            <div className="qr-row">
              <div className="qr-box">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt={`QR code to verify ${pet.name}'s vaccinations`} />
              </div>
              <div className="qr-text">
                <b>{verified.length ? [...new Set(verified.map((r) => r.vaccineName))].join(" · ") : "No verified vaccines yet"}</b>
                Scan this QR at any clinic or boarding facility to verify {pet.name}&apos;s full vaccination history instantly.
              </div>
            </div>

            {records.length > 0 && (
              <div className="vx-list">
                {records.map((r) => (
                  <div className="vx-row" key={String(r._id)}>
                    <div>
                      <div className="vn">{r.vaccineName}</div>
                      <div className="vd">Given {formatDate(r.dateGiven)}{r.nextDueDate ? ` · next ${formatDate(r.nextDueDate)}` : ""}{r.status === "rejected" && r.rejectionReason ? ` · ${r.rejectionReason}` : ""}</div>
                    </div>
                    <span className={`vx-status ${r.status}`}>{r.status[0].toUpperCase() + r.status.slice(1)}</span>
                  </div>
                ))}
              </div>
            )}
            <VaccinationForm petId={petId} />
          </div>

          <div className="card">
            <div className="card-head">
              <h3><span className="ci" style={{ background: "var(--card-mint)" }}><IconClockSolo color="#2E6B4F" /></span>Upcoming reminders</h3>
            </div>
            <div className="rem-list">
              {reminders.length === 0 && <div className="empty">Nothing due in the next 6 months.</div>}
              {reminders.map((r) => (
                <div className="rem-item" key={r.id}>
                  <div className="ri" style={{ background: r.kind === "vaccine" ? "var(--card-rose)" : "var(--card-sky)" }}>
                    {r.kind === "vaccine" ? <IconSyringe color="#C0493A" /> : <IconPin color="#2F6F8A" />}
                  </div>
                  <div><div className="rt">{r.type}</div><div className="rd">{r.detail}</div></div>
                  <div className="rwhen">{dueLabel(r.dueDate)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Quick actions</h3></div>
            <div className="quick-grid">
              <Link className="quick-card bg-sky" href="/clinics">
                <div className="qi"><IconPinDot color="#2F6F8A" /></div>
                <div className="qt">Find a nearby clinic</div>
              </Link>
              <Link className="quick-card bg-rose" href={`/chat?pet=${petId}`}>
                <div className="qi"><IconChat color="#C0493A" /></div>
                <div className="qt">Ask AI chatbot</div>
              </Link>
              <Link className="quick-card bg-butter" href="/profile/new">
                <div className="qi"><IconUser color="#A8762E" /></div>
                <div className="qt">Add another pet</div>
              </Link>
              <Link className="quick-card bg-mint" href="/services">
                <div className="qi"><IconMenu color="#2E6B4F" /></div>
                <div className="qt">All services</div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
