"use client";
import Link from "next/link";

export default function Error({ error, reset }) {
  return (
    <div className="state-page">
      <div className="state-body">
        <div className="state-card">
          <div className="big">Oops</div>
          <h1 className="display">Something went wrong.</h1>
          <p>We hit an unexpected problem loading this page. Please try again. If your pet needs urgent help, go to the nearest open vet clinic.</p>
          <div className="state-actions">
            <button className="btn-dark" onClick={() => reset()}>Try again</button>
            <Link className="btn-line" href="/">Go home</Link>
          </div>
          {process.env.NODE_ENV !== "production" && <pre style={{ marginTop: 24, textAlign: "left", fontSize: 11, color: "#9A3A2D", whiteSpace: "pre-wrap" }}>{String(error?.message)}</pre>}
        </div>
      </div>
    </div>
  );
}
