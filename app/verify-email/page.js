import "../styles/auth.css";
import SiteHeader from "@/components/SiteHeader";
import VerifyEmail from "@/components/forms/VerifyEmail";

export const metadata = { title: "Verify email — PawPoint", robots: { index: false } };

export default async function VerifyEmailPage({ searchParams }) {
  const token = (await searchParams).token;
  return (
    <div className="pg-auth">
      <SiteHeader variant="logo" />
      <div className="auth-wrap">
        <div className="auth-card wide" style={{ textAlign: "center" }}>
          {typeof token === "string" && token ? <VerifyEmail token={token} /> : (
            <>
              <h1 className="display">Link not valid</h1>
              <p className="sub-text">This verification link is missing its code. Open the link from your email again.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
