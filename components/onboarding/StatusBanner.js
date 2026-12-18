import Link from "next/link";

// Shown at the top of a vet / shop's own page. Pending profiles are never listed publicly.
export default function StatusBanner({ kind, status, hasProfile, reason, publicHref }) {
  const what = kind === "vet" ? "clinic" : "shop";
  if (!hasProfile) {
    return <div className="ob-banner info"><b>Complete your {what} profile</b>Fill in the details below and submit it. Nothing is public until our team approves it.</div>;
  }
  if (status === "approved") {
    return <div className="ob-banner ok"><b>Approved &amp; live</b>Your {what} is verified and visible to pet owners. <Link href={publicHref}>View public page</Link></div>;
  }
  if (status === "rejected") {
    return <div className="ob-banner bad"><b>Not approved</b>{reason ? `Reason: ${reason}. ` : ""}Update your details or documents below and submit again.</div>;
  }
  return <div className="ob-banner pending"><b>Pending approval</b>Your {what} is under review &mdash; you&apos;ll be notified once approved. It won&apos;t appear in any public listing until then.</div>;
}
