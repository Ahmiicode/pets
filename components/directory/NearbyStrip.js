"use client";
import { useEffect, useState } from "react";
import DirCard from "./DirCard";
import { distanceKm } from "@/lib/geo";

// Horizontal strip of approved profiles. Distances (and nearest-first order) appear once the visitor allows location.
export default function NearbyStrip({ items, kind }) {
  const [pos, setPos] = useState(null);
  const [state, setState] = useState("idle"); // idle | asking | denied

  function ask() {
    if (!navigator.geolocation) return setState("denied");
    setState("asking");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setPos({ lat: coords.latitude, lng: coords.longitude }); setState("idle"); },
      () => setState("denied"),
      { timeout: 8000 }
    );
  }

  // If the permission was already granted, use it without prompting again.
  useEffect(() => {
    navigator.permissions?.query({ name: "geolocation" }).then((r) => { if (r.state === "granted") ask(); }).catch(() => {});
  }, []);

  const rows = items
    .map((it) => ({ it, d: pos ? distanceKm(pos.lat, pos.lng, it.lat, it.lng) : null }))
    .sort((a, b) => (pos ? a.d - b.d : 0));

  return (
    <>
      <div className="dr-strip">
        {rows.map(({ it, d }) => <DirCard key={it.id} item={it} kind={kind} distanceKm={d} compact />)}
      </div>
      {!pos && (
        <div className="dr-locate">
          <button type="button" onClick={ask} disabled={state === "asking"}>{state === "asking" ? "Finding you…" : "Show distance from me"}</button>
          {state === "denied" && <span> Location is off — allow it in your browser to see distances.</span>}
        </div>
      )}
    </>
  );
}
