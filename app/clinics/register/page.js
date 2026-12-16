import "../../styles/admin.css";
import "../../styles/misc.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import ClinicForm from "@/components/forms/ClinicForm";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Register your clinic — PawPoint" };

export default async function RegisterClinic() {
  await requireUser();
  return (
    <div className="pg-clinics pg-admin">
      <SiteHeader />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/clinics" /></div>
        <div className="page-top">
          <h1 className="display">Register your clinic</h1>
          <p>Submit your details and documents. Our team reviews every clinic before it appears on the map.</p>
        </div>
        <div style={{ paddingBottom: 80 }}><ClinicForm mode="public" /></div>
      </div>
    </div>
  );
}
