import Link from "next/link";
import Img from "../Img";
import DeleteButton from "../DeleteButton";
import { price, PRODUCT_CATEGORIES } from "@/lib/storeMeta";

// `manage` shows a delete button instead of linking to the store.
export default function ProductCard({ p, manage = false }) {
  return (
    <article className="prod">
      <div className="ph">{p.imageUrl ? <Img src={p.imageUrl} alt={p.name} loading="lazy" /> : <span className="ph-empty">{PRODUCT_CATEGORIES[p.category] || "Product"}</span>}</div>
      <div className="pb">
        <div className="pc">{PRODUCT_CATEGORIES[p.category] || "Other"}</div>
        <h3>{p.name}</h3>
        {p.description && <p className="pd">{p.description}</p>}
        <div className="pr">
          <b>{price(p.price)}</b>
          {manage
            ? <DeleteButton url={`/api/products/${p.id || p._id}`} confirmText={`Delete "${p.name}"?`} />
            : p.store && <Link className="by" href={`/stores/${p.store._id}`}>{p.store.name}</Link>}
        </div>
      </div>
    </article>
  );
}
