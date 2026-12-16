import "../../styles/admin.css";
import "../../styles/stores.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import StoreForm from "@/components/forms/StoreForm";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Open your store — PawPoint" };

export default async function RegisterStore() {
  await requireUser();
  return (
    <div className="pg-stores pg-admin">
      <SiteHeader active="stores" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/stores" /></div>
        <div className="page-top"><div>
          <h1 className="display">Open your store</h1>
          <p>Pet shops, pharmacies, groomers and more. Our team reviews every store, then you can add your products and they appear in the feed.</p>
        </div></div>
        <div style={{ paddingBottom: 80 }}><StoreForm mode="public" /></div>
      </div>
    </div>
  );
}
