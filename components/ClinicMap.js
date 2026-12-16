"use client";
import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";

// OpenStreetMap tiles via Leaflet — free, no API key. To move to Google Maps later,
// swap this component only; ClinicFinder just passes it { clinics, selectedId, me }.
const pin = (cls) => L.divIcon({ className: "", html: `<div class="pin ${cls}"></div>`, iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -26] });
const dot = L.divIcon({ className: "", html: `<div class="pin me"></div>`, iconSize: [16, 16], iconAnchor: [8, 8] });

function Fly({ target }) {
  const map = useMap();
  useEffect(() => { if (target) map.flyTo(target, Math.max(map.getZoom(), 14), { duration: 0.6 }); }, [target, map]);
  return null;
}

export default function ClinicMap({ clinics, selectedId, onSelect, me }) {
  const sel = clinics.find((c) => c.id === selectedId);
  const center = me ? [me.lat, me.lng] : clinics[0] ? [clinics[0].lat, clinics[0].lng] : [30.3753, 69.3451];
  return (
    <MapContainer center={center} zoom={me || clinics.length ? 12 : 5} scrollWheelZoom style={{ height: "100%", width: "100%" }}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {me && <Marker position={[me.lat, me.lng]} icon={dot}><Popup>You are here</Popup></Marker>}
      {clinics.map((c) => (
        <Marker key={c.id} position={[c.lat, c.lng]} icon={pin(c.open ? "open" : "closed")} eventHandlers={{ click: () => onSelect(c.id) }}>
          <Popup><b>{c.name}</b><br />{c.openLabel}</Popup>
        </Marker>
      ))}
      <Fly target={sel ? [sel.lat, sel.lng] : me ? [me.lat, me.lng] : null} />
    </MapContainer>
  );
}
