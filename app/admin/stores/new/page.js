import AdminShell from "@/components/admin/AdminShell";
import StoreForm from "@/components/forms/StoreForm";

export const metadata = { title: "Add store — PawPoint Admin" };

export default function NewStore() {
  return (
    <AdminShell active="stores" back="/admin/stores">
      <div className="top-row">
        <div>
          <h1 className="display">Add a store</h1>
          <div className="sub">Publish it straight away, or leave it pending. You can add products afterwards.</div>
        </div>
      </div>
      <StoreForm mode="admin" />
    </AdminShell>
  );
}
