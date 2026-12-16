import Link from "next/link";
import { PawMark } from "./icons";

export default function Logo({ tagline = false, href = "/" }) {
  return (
    <Link className="logo" href={href}>
      <div className="mark"><PawMark size={20} /></div>
      {tagline ? (
        <div><div className="text">PawPoint</div><div className="sub">VACCINATION &middot; CLINICS &middot; AI</div></div>
      ) : (
        <div className="text">PawPoint</div>
      )}
    </Link>
  );
}
