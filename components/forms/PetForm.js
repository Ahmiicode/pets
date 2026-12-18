"use client";
import Link from "next/link";
import { useState } from "react";
import ImageUpload from "../ImageUpload";
import { useSubmit } from "./useSubmit";

const SPECIES = ["Dog", "Cat", "Bird", "Rabbit", "Other"];

// Used for both "create" (pet undefined) and "edit" (pet given).
export default function PetForm({ pet }) {
  const { send, error, busy } = useSubmit();
  const [f, setF] = useState({
    species: pet?.species || "Dog",
    name: pet?.name || "",
    breed: pet?.breed || "",
    age: pet?.age || "",
    weight: pet?.weight || "",
    notes: pet?.notes || "",
    photoUrl: pet?.photoUrl || "",
    listedForMatch: pet?.listedForMatch || false,
    matchType: pet?.matchType || "both",
    location: pet?.location || "",
    latitude: pet?.latitude ?? "",
    longitude: pet?.longitude ?? "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  function submit(e) {
    e.preventDefault();
    if (pet) send(`/api/pets/${pet.id}`, f, "PUT");
    else send("/api/pets", f);
  }

  return (
    <>
      <ImageUpload kind="pet" value={f.photoUrl} onChange={(url) => setF({ ...f, photoUrl: url })} />
      <form onSubmit={submit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="field">
          <label>Species</label>
          <div className="species-row">
            {SPECIES.map((s) => (
              <button type="button" key={s} className={`species-pill${f.species === s ? " active" : ""}`} onClick={() => setF({ ...f, species: s })}>{s}</button>
            ))}
          </div>
        </div>
        <div className="row2">
          <div className="field"><label htmlFor="pname">Pet name</label><input id="pname" type="text" required placeholder="Bruno" value={f.name} onChange={set("name")} /></div>
          <div className="field"><label htmlFor="breed">Breed</label><input id="breed" type="text" placeholder="Labrador" value={f.breed} onChange={set("breed")} /></div>
        </div>
        <div className="row2">
          <div className="field"><label htmlFor="age">Age</label><input id="age" type="text" placeholder="2 years" value={f.age} onChange={set("age")} /></div>
          <div className="field"><label htmlFor="weight">Weight</label><input id="weight" type="text" placeholder="24 kg" value={f.weight} onChange={set("weight")} /></div>
        </div>
        <div className="field">
          <label htmlFor="notes">Existing conditions or notes <span style={{ fontWeight: 400 }}>(optional)</span></label>
          <input id="notes" type="text" placeholder="Allergies, past surgeries, etc." value={f.notes} onChange={set("notes")} />
        </div>
        <div className="match-box">
          <label className="match-toggle">
            <input type="checkbox" checked={f.listedForMatch} onChange={(e) => setF({ ...f, listedForMatch: e.target.checked })} />
            <span><b>List on Find a Match</b><em>Show {f.name || "your pet"} to other owners for breeding or playdates. Every listing is reviewed by our team first.</em></span>
          </label>
          {f.listedForMatch && (
            <>
              {pet && <div className="match-status">Listing status: <b>{pet.approvalStatus === "approved" ? "Approved & visible" : pet.approvalStatus === "rejected" ? `Rejected${pet.rejectionReason ? ` — ${pet.rejectionReason}` : ""}` : "Pending review"}</b></div>}
              <div className="field">
                <label>Looking for</label>
                <div className="species-row">
                  {[["breeding", "Breeding"], ["playdate", "Playdate"], ["both", "Both"]].map(([k, v]) => (
                    <button type="button" key={k} className={`species-pill${f.matchType === k ? " active" : ""}`} onClick={() => setF({ ...f, matchType: k })}>{v}</button>
                  ))}
                </div>
              </div>
              <div className="field"><label htmlFor="loc">Area / city</label><input id="loc" type="text" placeholder="Gulshan-e-Iqbal, Karachi" value={f.location} onChange={set("location")} /></div>
            </>
          )}
        </div>
        <button className="submit" type="submit" disabled={busy}>{busy ? "Saving…" : pet ? "Save changes" : "Save pet profile"}</button>
      </form>
      <div className="skip">{pet ? <Link href="/dashboard">Cancel</Link> : <>You can also <Link href="/dashboard">skip for now</Link></>}</div>
    </>
  );
}
