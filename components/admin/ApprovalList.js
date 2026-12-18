import Link from "next/link";
import Img from "../Img";

export const STATUSES = ["pending", "approved", "rejected"];

/** Tabs: Pending / Approved / Rejected / All with counts. `counts` = { pending, approved, rejected }. */
export function StatusTabs({ base, active, counts }) {
  const total = STATUSES.reduce((n, s) => n + (counts[s] || 0), 0);
  return (
    <div className="filter-row">
      {STATUSES.map((s) => (
        <Link key={s} className={`filter${active === s ? " active" : ""}`} href={`${base}?status=${s}`}>{s[0].toUpperCase() + s.slice(1)} &middot; {counts[s] || 0}</Link>
      ))}
      <Link className={`filter${active === "all" ? " active" : ""}`} href={`${base}?status=all`}>All &middot; {total}</Link>
    </div>
  );
}

/** Reads ?status= (default pending) and validates it. */
export const pickStatus = (v) => (STATUSES.includes(v) || v === "all" ? v : "pending");

export const Pill = ({ status }) => <span className={`status ${status === "approved" ? "ok" : status === "pending" ? "pending" : "bad"}`}>{status[0].toUpperCase() + status.slice(1)}</span>;

/** One table row that expands (native <details>) to show the submission and the approve / reject buttons. */
export function ApprovalRow({ title, sub, thumb, when, status, children, actions }) {
  return (
    <details className="ap-row">
      <summary>
        <div className="ap-c main">
          <div className="ap-thumb">{thumb ? <Img src={thumb} alt="" /> : <span>{title[0]}</span>}</div>
          <div><b>{title}</b><span>{sub}</span></div>
        </div>
        <div className="ap-c when">{when}</div>
        <div className="ap-c"><Pill status={status} /></div>
        <div className="ap-chev" aria-hidden="true">&#9662;</div>
      </summary>
      <div className="ap-body">
        {children}
        <div className="ap-actions">{actions}</div>
      </div>
    </details>
  );
}

export const TableHead = ({ cols = ["Name", "Submitted", "Status"] }) => (
  <div className="ap-head"><div className="ap-c main">{cols[0]}</div><div className="ap-c when">{cols[1]}</div><div className="ap-c">{cols[2]}</div><div className="ap-chev" /></div>
);

export const Info = ({ rows }) => (
  <dl className="ap-info">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
);
