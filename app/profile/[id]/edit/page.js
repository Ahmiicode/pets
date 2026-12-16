import { notFound } from "next/navigation";
import "../../../styles/profile.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import PetForm from "@/components/forms/PetForm";
import { requireUser } from "@/lib/auth";
import { ownedPet } from "@/lib/pets";

export const metadata = { title: "Edit pet — PawPoint" };

export default async function EditPet({ params }) {
  const user = await requireUser();
  const doc = await ownedPet((await params).id, user);
  if (!doc) notFound();
  const pet = { id: String(doc._id), name: doc.name, species: doc.species, breed: doc.breed, age: doc.age, weight: doc.weight, notes: doc.notes, photoUrl: doc.photoUrl };
  return (
    <div className="pg-profile">
      <SiteHeader variant="logo" />
      <div className="wrap back-row"><BackButton fallback="/dashboard" /></div>
      <div className="form-wrap">
        <div className="form-card">
          <div className="eyebrow">Edit pet profile</div>
          <h1 className="display">Update {pet.name}.</h1>
          <p className="sub-text">Changes show up on the dashboard and in the vaccination certificate straight away.</p>
          <PetForm pet={pet} />
        </div>
      </div>
    </div>
  );
}
