import { IconWhatsApp } from "../icons";
import { waLink } from "@/lib/directoryMeta";

export default function WhatsAppButton({ number, text, compact = false }) {
  if (!number) return null;
  return (
    <a className={`dr-wa${compact ? " sm" : ""}`} href={waLink(number, text)} target="_blank" rel="noopener noreferrer">
      <IconWhatsApp size={16} sw={2} />WhatsApp
    </a>
  );
}
