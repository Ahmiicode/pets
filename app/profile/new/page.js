import "../../styles/profile.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import PetForm from "@/components/forms/PetForm";
import { requireOwner } from "@/lib/auth";

export const metadata = { title: "Create pet profile — PawPoint" };

export default async function NewPet() {
  await requireOwner();
  return (
    <div className="pg-profile">
      <SiteHeader variant="logo" />
      <div className="wrap back-row"><BackButton fallback="/dashboard" /></div>
      <div className="progress-wrap">
        <div className="steps-mini"><div className="bar done"></div><div className="bar done"></div><div className="bar"></div></div>
        <div className="steps-mini-label">Step 2 of 3</div>
      </div>
      <div className="form-wrap">
        <div className="form-card">
          <div className="eyebrow">Create pet profile</div>
          <h1 className="display">Tell us about your pet.</h1>
          <p className="sub-text">This becomes your pet&apos;s home for records, reminders, and vaccination certificates.</p>
          <PetForm />
        </div>
      </div>
    </div>
  );
}
