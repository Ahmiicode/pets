import { notFound } from "next/navigation";
import "../../styles/directory.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Img from "@/components/Img";
import Stars from "@/components/directory/Stars";
import VerifiedBadge from "@/components/directory/VerifiedBadge";
import WhatsAppButton from "@/components/directory/WhatsAppButton";
import Reviews from "@/components/directory/Reviews";
import MessageButton from "@/components/messages/MessageButton";
import { getCurrentUser } from "@/lib/auth";
import { getPublic } from "@/lib/directory";
import { price } from "@/lib/directoryMeta";
import ShopProfile from "@/models/ShopProfile";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const s = await getPublic("shop", (await params).id);
  return { title: s ? `${s.name} — PawPoint` : "Shop — PawPoint" };
}

export default async function ShopPage({ params }) {
  const id = (await params).id;
  const shop = await getPublic("shop", id); // null unless approved + verified
  if (!shop) notFound();
  const [me, owner] = await Promise.all([getCurrentUser(), ShopProfile.findById(id).select("user").lean()]);
  return (
    <div className="pg-dir">
      <SiteHeader active="shops" />
      <div className="wrap">
        <div className="back-row"><BackButton fallback="/shops" /></div>
        <div className="dr-detail">
          <div className="dr-detail-photo">{shop.photoUrl ? <Img src={shop.photoUrl} alt={shop.name} /> : <span className="dr-ph">{shop.name[0]}</span>}</div>
          <div className="dr-detail-info">
            <VerifiedBadge />
            <h1 className="display">{shop.name}</h1>
            <Stars value={shop.rating} count={shop.reviewCount} size={17} />
            <p className="dr-line">{shop.address}</p>
            <div className="dr-actions big">
              <MessageButton contextType="shop" contextRef={shop.id} toUserId={String(owner?.user)} name={shop.name} loggedIn={Boolean(me)} isOwn={me?.id === String(owner?.user)} />
              <WhatsAppButton number={shop.whatsappNumber} text={`Hi ${shop.name}, I found you on PawPoint.`} />
              {shop.phone && <a className="dr-view" href={`tel:${shop.phone}`}>Call {shop.phone}</a>}
              <a className="dr-view" href={`https://www.openstreetmap.org/?mlat=${shop.lat}&mlon=${shop.lng}#map=16/${shop.lat}/${shop.lng}`} target="_blank" rel="noopener noreferrer">Directions</a>
            </div>
          </div>
        </div>

        <section className="dr-products">
          <h2 className="display">Products &amp; prices</h2>
          {shop.products.length === 0 && <p className="dr-empty-s">This shop hasn&apos;t listed any products yet.</p>}
          <div className="dr-pgrid">
            {shop.products.map((p) => (
              <article className="dr-prod" key={p.id}>
                <div className="dr-prod-ph">{p.photoUrl ? <Img src={p.photoUrl} alt={p.name} loading="lazy" /> : <span className="dr-ph sm">{p.name[0]}</span>}</div>
                <div className="dr-prod-b">
                  <h3>{p.name}</h3>
                  {p.description && <p>{p.description}</p>}
                  <div className="dr-prod-r"><b>{price(p.price)}</b>{!p.inStock && <span className="dr-oos">Out of stock</span>}</div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <Reviews type="shop" item={shop} me={me} ownerId={owner?.user} />
      </div>
      <SiteFooter />
    </div>
  );
}
