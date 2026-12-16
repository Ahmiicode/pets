import AdminShell from "@/components/admin/AdminShell";
import ClinicForm from "@/components/forms/ClinicForm";

export const metadata = { title: "Add clinic — PawPoint Admin" };

export default function NewClinic() {
  return (
    <AdminShell active="clinics" back="/admin/clinics">
      <div className="top-row">
        <div>
          <h1 className="display">Add a clinic</h1>
          <div className="sub">Publish it straight away, or leave it pending for the verification queue.</div>
        </div>
      </div>
      <ClinicForm mode="admin" />
    </AdminShell>
  );
}
