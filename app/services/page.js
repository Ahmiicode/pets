import Link from "next/link";
import "../styles/services.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { IconSyringeTicks, IconPinDot, IconChat, IconClock, IconUser, IconArrow } from "@/components/icons";

export const metadata = { title: "Services — PawPoint" };

const Tags = ({ items }) => (
  <div className="tag-row">
    {items.map((t, i) => (
      <span key={t}>{i > 0 && <span className="sep">&middot;</span>}<span className="tag">{t}</span></span>
    ))}
  </div>
);

export default function Services() {
  return (
    <div className="pg-services">
      <SiteHeader active="services" />

      <div className="page-hero wrap">
        <div className="kicker">What&apos;s inside</div>
        <h1 className="display">Everything your pet needs, in one place.</h1>
        <p>Five focused modules, each built around one real problem: pet owners panic in emergencies and can&apos;t find help fast.</p>
      </div>

      <section>
        <div className="wrap">
          <div className="svc-list">
            <div className="svc">
              <div className="mi bg-butter"><IconSyringeTicks size={24} color="#A8762E" /></div>
              <div className="body">
                <h3>Vaccination Certificate</h3>
                <p>A digital record for every vaccine your pet has had, with a QR code that lets clinics, groomers, or boarding facilities verify it instantly &mdash; no more lost paper certificates.</p>
                <Tags items={["Digital record", "QR verification", "PDF export", "Expiry tracking"]} />
              </div>
            </div>
            <div className="svc">
              <div className="mi bg-sky"><IconPinDot size={24} color="#2F6F8A" /></div>
              <div className="body">
                <h3>Nearby Vet Clinics</h3>
                <p>A live map of clinics around you, showing which are open right now, how far they are, and their ratings &mdash; so you never waste time calling closed clinics during a scare.</p>
                <Tags items={["Live map", "Open/closed status", "One-tap call", "Directions"]} />
              </div>
            </div>
            <div className="svc">
              <div className="mi bg-rose"><IconChat size={24} color="#C0493A" /></div>
              <div className="body">
                <h3>AI Emergency Chatbot</h3>
                <p>Describe what&apos;s wrong and the chatbot asks a few quick questions, judges severity &mdash; mild, moderate, or emergency &mdash; gives first-aid steps, and connects you straight to the nearest open clinic.</p>
                <Tags items={["Symptom triage", "First-aid steps", "Severity scoring", "24/7"]} />
              </div>
            </div>
            <div className="svc">
              <div className="mi bg-mint"><IconClock size={24} color="#2E6B4F" /></div>
              <div className="body">
                <h3>Vaccine &amp; Checkup Reminders</h3>
                <p>Automatic alerts before a vaccine or checkup is due, sent to your phone or email, so nothing falls through the cracks.</p>
                <Tags items={["Push alerts", "Email alerts", "Custom schedule"]} />
              </div>
            </div>
            <div className="svc" style={{ borderBottom: "none" }}>
              <div className="mi bg-peach"><IconUser size={24} color="#B5651D" /></div>
              <div className="body">
                <h3>Pet Profile &amp; Records</h3>
                <p>A home for every pet you own &mdash; breed, age, weight, and a full medical history timeline, all in one place and easy to share with a new vet.</p>
                <Tags items={["Multiple pets", "Medical history", "Easy sharing"]} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="cta-band">
            <h2 className="display">Ready to set up your pet&apos;s profile?</h2>
            <p>Takes less than two minutes &mdash; and the next reminder is one less thing to worry about.</p>
            <Link className="cta-white" href="/signup">Get started <IconArrow size={14} sw={2.4} /></Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
