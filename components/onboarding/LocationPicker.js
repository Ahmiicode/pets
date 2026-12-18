"use client";
import { useState } from "react";

// Latitude / longitude inputs plus a "use my current location" button.
export default function LocationPicker({ lat, lng, onChange }) {
  const [msg, setMsg] = useState("");
  function locate() {
    setMsg("");
    if (!navigator.geolocation) return setMsg("Your browser can't share location. Enter the coordinates manually.");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => onChange(coords.latitude.toFixed(6), coords.longitude.toFixed(6)),
      () => setMsg("Couldn't get your location. Allow it in the browser, or enter the coordinates manually."),
      { timeout: 10000 }
    );
  }
  return (
    <div className="ob-field">
      <label>Location</label>
      <div className="ob-two">
        <input required inputMode="decimal" placeholder="Latitude, e.g. 24.9215" value={lat} onChange={(e) => onChange(e.target.value, lng)} aria-label="Latitude" />
        <input required inputMode="decimal" placeholder="Longitude, e.g. 67.0924" value={lng} onChange={(e) => onChange(lat, e.target.value)} aria-label="Longitude" />
      </div>
      <button type="button" className="ob-link" onClick={locate}>Use my current location</button>
      {msg && <div className="ob-hint err">{msg}</div>}
      <div className="ob-hint">Tip: stand at the {`clinic or shop`} when you tap the button for an exact pin.</div>
    </div>
  );
}
