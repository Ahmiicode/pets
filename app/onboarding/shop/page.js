import "../../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import ShopForm from "@/components/onboarding/ShopForm";
import StatusBanner from "@/components/onboarding/StatusBanner";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { homeFor } from "@/lib/roles";
import ShopProfile from "@/models/ShopProfile";

export const metadata = { title: "Your shop — PawPoint" };
export const dynamic = "force-dynamic";

export default async function ShopOnboarding() {
  const user = await requireUser();
  if (user.role !== "shop") redirect(homeFor(user.role));
  await connectDB();
  const p = await ShopProfile.findOne({ user: user.id }).lean();
  const initial = p && {
    shopName: p.shopName, phone: p.phone, whatsappNumber: p.whatsappNumber, address: p.address,
    latitude: p.latitude, longitude: p.longitude, photoUrl: p.photoUrl, licenseDocUrl: p.licenseDocUrl,
    products: p.products.map((x) => ({ name: x.name, price: String(x.price), description: x.description, photoUrl: x.photoUrl, inStock: x.inStock !== false })),
  };
  return (
    <div className="pg-dir">
      <SiteHeader />
      <div className="wrap ob-wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <div className="dr-head">
          <h1 className="display">{p ? p.shopName : "Set up your shop"}</h1>
          <p>Hi {user.name.split(" ")[0]} &mdash; this is your shop dashboard. Customers see your shop and products once it&apos;s approved.</p>
        </div>
        <StatusBanner kind="shop" status={user.approvalStatus} hasProfile={Boolean(p)} reason={user.rejectionReason} publicHref={p ? `/shops/${p._id}` : "/shops"} />
        <ShopForm initial={initial} submitted={Boolean(p)} />
      </div>
    </div>
  );
}
