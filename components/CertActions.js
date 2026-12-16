"use client";
import { useState } from "react";
import { IconPrint, IconCopy, IconCheck } from "./icons";

export default function CertActions() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="cert-actions no-print">
      <button onClick={() => window.print()}><IconPrint size={15} />Print / Save as PDF</button>
      <button
        onClick={async () => {
          try { await navigator.clipboard.writeText(window.location.origin + window.location.pathname); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
        }}
      >
        {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}{copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
