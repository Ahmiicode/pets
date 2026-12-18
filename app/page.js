import Link from "next/link";
import "./styles/home.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import NewsletterForm from "@/components/NewsletterForm";
import Img from "@/components/Img";
import HomeDirectory from "@/components/directory/HomeDirectory";
import "./styles/directory.css";
import { IMG } from "@/lib/images";
import { IconSyringe, IconSyringeTicks, IconPinDot, IconChat, IconClock, IconUser, IconArrow } from "@/components/icons";

export default async function Home() {
  return (
    <div className="pg-home">
      <SiteHeader active="home" />

      <div className="hero">
        <div className="wrap">
          <div className="hero-text">
            <div className="eyebrow"><span className="dot"></span>Pet health, simplified</div>
            <h1 className="hero-h display">A safer, happier<br /><em>pet</em>, one app away.</h1>
            <p>Digital vaccination records, nearby open vet clinics, and an AI chatbot that knows what to do the moment something feels wrong.</p>
            <div className="cta-row">
              <Link className="cta-primary" href="/signup">Explore PawPoint <IconArrow size={15} sw={2.4} /></Link>
              <a className="cta-ghost" href="#how">See how it works</a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="blob-bg"></div>
            <div className="hero-photo"><Img src={IMG.dog} alt="Happy dog" /></div>
            <div className="float-card fc1">
              <div className="fi" style={{ background: "var(--card-rose)" }}><IconSyringe color="#C0493A" /></div>
              <div><div className="ft">Vaccine record</div><div className="fs">Up to date</div></div>
            </div>
            <div className="float-card fc2">
              <div className="fi" style={{ background: "var(--card-sky)" }}><IconPinDot color="#2F6F8A" /></div>
              <div><div className="ft">4 clinics open</div><div className="fs">Near you now</div></div>
            </div>
            <div className="float-card fc3">
              <div className="fi" style={{ background: "var(--card-mint)" }}><IconChat color="#2E6B4F" /></div>
              <div><div className="ft">AI Chat ready</div><div className="fs">24/7 guidance</div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap">
        <div className="stats-band">
          <div className="stat"><div className="num">12k+</div><div className="lbl">Pets registered</div></div>
          <div className="stat"><div className="num">480</div><div className="lbl">Partner clinics</div></div>
          <div className="stat"><div className="num">&lt;2 min</div><div className="lbl">Avg. AI response</div></div>
          <div className="stat"><div className="num">24/7</div><div className="lbl">Emergency support</div></div>
        </div>
      </div>

      <section id="modules">
        <div className="wrap">
          <div className="section-head">
            <div className="kicker">What&apos;s inside</div>
            <h2 className="display">Core modules</h2>
            <p>Five focused tools, built around one real problem: pet owners panic in emergencies and can&apos;t find help fast.</p>
          </div>
          <div className="mod-grid">
            <div className="mod-card bg-butter">
              <div className="mn">01 / Most used</div>
              <div className="mi"><IconSyringeTicks size={30} color="#A8762E" sw={1.7} /></div>
              <h4>Vaccination Certificate</h4>
              <p>A digital record for every shot, with a QR code any clinic can scan to verify it on the spot &mdash; the paper slip finally retired.</p>
            </div>
            <div className="mod-card bg-sky">
              <div className="mi"><IconPinDot size={20} color="#2F6F8A" /></div>
              <h4>Nearby Vet Clinics</h4>
              <p>Live map with open/closed status.</p>
            </div>
            <div className="mod-card bg-rose">
              <div className="mi"><IconChat size={20} color="#C0493A" /></div>
              <h4>AI Emergency Chatbot</h4>
              <p>Instant triage and first-aid steps.</p>
            </div>
            <div className="mod-card bg-mint">
              <div className="mi"><IconClock size={20} color="#2E6B4F" /></div>
              <h4>Vaccine Reminders</h4>
              <p>Automatic alerts before they&apos;re due.</p>
            </div>
            <div className="mod-card bg-peach">
              <div className="mi"><IconUser size={20} color="#B5651D" /></div>
              <h4>Pet Profile &amp; Records</h4>
              <p>Every pet, every medical record.</p>
            </div>
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="split">
          <div className="half"><Img src={IMG.kitten} alt="Kitten" /></div>
          <div className="half dark">
            <div className="split-copy">
              <div className="k">AI Emergency Chatbot</div>
              <h3 className="display" style={{ color: "#fff" }}>Emergency ready, any hour.</h3>
              <p>When something feels wrong, open AI Chat for instant first-aid steps and a one-tap call to the nearest open clinic.</p>
              <Link href="/chat">Try AI Chat <IconArrow size={14} sw={2.4} /></Link>
            </div>
          </div>
        </div>
      </section>

      <HomeDirectory />

      <section id="how">
        <div className="wrap">
          <div className="section-head">
            <div className="kicker">Built for peace of mind</div>
            <h2 className="display">How it works</h2>
          </div>
          <div className="steps">
            <div className="step"><div className="sn">01</div><h4>Add your pet</h4><p>Profile with breed, age &amp; records.</p></div>
            <div className="step"><div className="sn">02</div><h4>Get reminders</h4><p>Never miss a vaccine or checkup.</p></div>
            <div className="step"><div className="sn">03</div><h4>Ask AI, any time</h4><p>First-aid guidance in seconds.</p></div>
            <div className="step"><div className="sn">04</div><h4>Stay verified</h4><p>Show your pet&apos;s digital certificate.</p></div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="band">
            <div className="band-photo"><Img src={IMG.vetCat} alt="Vet examining cat" /></div>
            <div className="band-copy">
              <h3 className="display-i">Caring, made simple.</h3>
              <p>Every module is built around one goal: helping pet owners act fast and confidently, from routine care to real emergencies.</p>
              <div className="chip-list">
                <div className="chip"><span className="ci">01</span>Certificates</div>
                <div className="chip"><span className="ci">02</span>Clinic locator</div>
                <div className="chip"><span className="ci">03</span>AI first-aid</div>
                <div className="chip"><span className="ci">04</span>Smart reminders</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap spotlight">
          <div className="img"><Img src={IMG.dogVet} alt="Dog at the vet" /></div>
          <div className="txt">
            <div className="meta"><IconChat size={13} color="#C0493A" sw={2.4} />Module spotlight</div>
            <h3 className="display">When every minute counts.</h3>
            <p>The chatbot asks a few quick questions, judges severity &mdash; mild, moderate, or emergency &mdash; gives first-aid steps, and if needed, connects straight to the nearest open clinic. No panicked searching.</p>
            <Link className="cta-ghost" href="/chat">See it in action &rarr;</Link>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="section-head">
            <div className="kicker">Every pet, welcome</div>
            <h2 className="display">Not just dogs and cats.</h2>
          </div>
          <div className="gallery">
            <a className="g1"><Img src={IMG.macaw} alt="Macaw" /></a>
            <a className="g2"><Img src={IMG.dalmatian} alt="Dalmatian" /></a>
            <a className="g3"><Img src={IMG.rabbit} alt="Rabbit" /></a>
            <a className="g4"><Img src={IMG.dogVet} alt="Dog at the vet" style={{ objectPosition: "center 15%" }} /></a>
          </div>
        </div>
      </section>

      <section id="about">
        <div className="wrap about">
          <div className="txt">
            <div className="k">About PawPoint</div>
            <h2 className="display">Built to solve a real problem.</h2>
            <p>Pet owners lose paper vaccination records and panic during emergencies with no quick way to find help. PawPoint brings records, clinics, and AI guidance into one simple place &mdash; for every kind of pet.</p>
            <Link className="hbtn" href="/services" style={{ display: "inline-block" }}>Learn more</Link>
          </div>
          <div className="about-grid">
            <div><Img src={IMG.dog} alt="Dog" /></div>
            <div><Img src={IMG.vetCat} alt="Vet" /></div>
            <div><Img src={IMG.rabbit} alt="Rabbit" /></div>
            <div><Img src={IMG.kitten} alt="Cat" /></div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="quote-wrap">
            <h2 className="display">Loved by pet owners.</h2>
            <p>Vaccination records, live clinic info, and an AI chatbot that&apos;s there the moment something feels wrong &mdash; all in one simple place.</p>
            <div className="avatars">
              <div><Img src={IMG.dog} alt="" /></div>
              <div><Img src={IMG.kitten} alt="" /></div>
              <div><Img src={IMG.vetCat} alt="" /></div>
              <div><Img src={IMG.rabbit} alt="" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="newsletter">
        <div className="wrap">
          <div className="k">Stay updated</div>
          <h2 className="display">Join the waitlist</h2>
          <p>Be first to know when PawPoint launches near you.</p>
          <NewsletterForm />
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
