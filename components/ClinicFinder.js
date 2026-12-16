"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { IconPhone, IconNavigate } from "./icons";

const ClinicMap = dynamic(() => import("./ClinicMap"), { ssr: false, loading: () => <div style={{ height: "100%", display: "grid", placeItems: "center", color: "var(--sub)", fontSize: 13 }}>Loading map…</div> });

const km = (n) => (n < 1 ? `${Math.round(n * 1000)} m` : `${n.toFixed(1)} km`);

export default function ClinicFinder({ initial }) {
  const [clinics, setClinics] = useState(initial);
  const [selected, setSelected] = useState(null);
  const [me, setMe] = useState(null);
  const [msg, setMsg] = useState("");

  function locate() {
    if (!navigator.geolocation) return setMsg("Your browser doesn't support location.");
    setMsg("Finding you…");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const pos = { lat: coords.latitude, lng: coords.longitude };
        setMe(pos);
        const res = await fetch(`/api/clinics?lat=${pos.lat}&lng=${pos.lng}`);
        const data = await res.json();
        if (res.ok) setClinics(data.clinics);
        setMsg("");
      },
      () => setMsg("Couldn't get your location. Allow location access and try again."),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  return (
    <div className="finder">
      <div>
        <div className="finder-list">
          {clinics.length === 0 && <div style={{ color: "var(--sub)", fontSize: 13.5 }}>No verified clinics yet.</div>}
          {clinics.map((c) => (
            <div key={c.id} role="button" tabIndex={0} className={`cl${selected === c.id ? " sel" : ""}`} onClick={() => setSelected(c.id)} onKeyDown={(e) => e.key === "Enter" && setSelected(c.id)}>
              <div className="n">{c.name}</div>
              <div className="a">{c.address}</div>
              <div className="r">
                <span className={c.open ? "badge-open" : "badge-closed"}>{c.openLabel}</span>
                {c.distanceKm != null && <span style={{ color: "var(--sub)", fontWeight: 600 }}>{km(c.distanceKm)} away</span>}
              </div>
              <div className="acts">
                {c.phone && <a href={`tel:${c.phone}`} onClick={(e) => e.stopPropagation()} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><IconPhone size={14} />Call</a>}
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><IconNavigate size={14} />Directions</a>
              </div>
            </div>
          ))}
        </div>
        <button className="locate" onClick={locate}>{me ? "Update my location" : "Sort by distance from me"}</button>
        {msg && <div style={{ fontSize: 12, color: "var(--sub)", marginTop: 6 }}>{msg}</div>}
      </div>
      <div className="map-box"><ClinicMap clinics={clinics} selectedId={selected} onSelect={setSelected} me={me} /></div>
    </div>
  );
}
