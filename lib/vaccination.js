// Overall vaccination status for a pet, from its records.
// ok = at least one verified record and none overdue · overdue · pending (only unverified) · none
export function vaccinationStatus(records = [], now = new Date()) {
  const verified = records.filter((r) => r.status === "verified");
  if (verified.some((r) => r.nextDueDate && new Date(r.nextDueDate) < now))
    return { key: "overdue", label: "Overdue", pill: "bad" };
  if (verified.length) return { key: "ok", label: "Up to date", pill: "ok" };
  if (records.some((r) => r.status === "pending")) return { key: "pending", label: "Pending", pill: "pending" };
  return { key: "none", label: "No records", pill: "pending" };
}
