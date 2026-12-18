import { IconPaw, IconStethoscope, IconBag } from "../icons";

// Paw = pet match chat, stethoscope = vet chat, bag = shop chat. Colours come from the existing palette.
const MAP = {
  pet_match: { Icon: IconPaw, bg: "var(--teal-pale)", fg: "var(--teal-dark)", label: "Pet match" },
  vet: { Icon: IconStethoscope, bg: "var(--card-rose)", fg: "#C0493A", label: "Vet" },
  shop: { Icon: IconBag, bg: "var(--card-butter)", fg: "#A8762E", label: "Shop" },
};
export const TYPE_LABEL = Object.fromEntries(Object.entries(MAP).map(([k, v]) => [k, v.label]));

export default function TypeIcon({ type, size = 16 }) {
  const m = MAP[type] || MAP.pet_match;
  return <span className="ms-type" style={{ background: m.bg, color: m.fg }} title={m.label}><m.Icon size={size} sw={2} /></span>;
}
