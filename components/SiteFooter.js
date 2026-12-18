import Link from "next/link";
import { PawMark } from "./icons";
import { getSession } from "@/lib/auth";

export default async function SiteFooter() {
  const session = await getSession();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="f-grid">
          <div className="f-brand">
            <div className="f-mark"><span className="mark"><PawMark size={18} /></span><span className="f-name">PawPoint</span></div>
            <p>Digital vaccination records, nearby open vet clinics and AI first-aid guidance &mdash; for every kind of pet.</p>
          </div>
          <div className="f-col">
            <h5>Product</h5>
            <Link href="/services">Services</Link>
            <Link href="/clinics">Find a clinic</Link>
            <Link href="/vets">Verified vets</Link>
            <Link href="/shops">Pet shops</Link>
            <Link href="/match">Find a Match</Link>
            <Link href="/chat">AI first-aid chat</Link>
            <Link href="/#how">How it works</Link>
          </div>
          <div className="f-col">
            <h5>Account</h5>
            {session ? <Link href="/dashboard">Dashboard</Link> : <><Link href="/login">Log in</Link><Link href="/signup">Create account</Link></>}
            <Link href="/profile/new">Add a pet</Link>
            <Link href="/signup?role=vet">Join as a vet</Link>
            <Link href="/signup?role=shop">Open your shop</Link>
          </div>
          <div className="f-col">
            <h5>Company</h5>
            <Link href="/#about">About PawPoint</Link>
            <Link href="/#modules">Core modules</Link>
          </div>
        </div>
        <div className="f-note">
          <b>In an emergency, don&apos;t wait.</b> PawPoint gives general guidance only and is not a substitute for veterinary care &mdash; go to the nearest open clinic.
        </div>
        <div className="f-bottom">
          <span>&copy; {new Date().getFullYear()} PawPoint. All rights reserved.</span>
          <span>Made with care for pets and their people.</span>
        </div>
      </div>
    </footer>
  );
}
