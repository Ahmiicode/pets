"use client";
/* eslint-disable @next/next/no-img-element */
// Plain <img> that quietly hides itself if the file isn't in /public/images yet,
// so the pastel/sand placeholder behind it shows instead of a broken-image icon.
// Cloudinary uploads are served resized + auto-format/quality (a 4MB phone photo becomes ~60KB).
const CLD = "/image/upload/";
function optimise(src) {
  if (typeof src !== "string" || !src.includes("res.cloudinary.com") || !src.includes(CLD)) return src;
  const [head, tail] = src.split(CLD);
  if (/^(?:[a-z]{1,3}_[^/]+,?)+\//.test(tail)) return src; // already has a transformation
  return `${head}${CLD}f_auto,q_auto,w_900,c_limit/${tail}`;
}
export default function Img({ src, alt = "", ...rest }) {
  if (!src) return null;
  return <img src={optimise(src)} alt={alt} decoding="async" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} {...rest} />;
}
