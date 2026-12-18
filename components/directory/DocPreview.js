// Preview of an uploaded licence / registration document (image or PDF) with an "open" link.
export default function DocPreview({ url, label }) {
  if (!url) return <div className="ap-doc"><div className="ap-doc-l">{label}</div><div className="ap-doc-missing">Not uploaded</div></div>;
  const pdf = /\.pdf($|\?)/i.test(url);
  return (
    <div className="ap-doc">
      <div className="ap-doc-l">{label} <a href={url} target="_blank" rel="noopener noreferrer">Open in new tab</a></div>
      {pdf
        ? <iframe src={url} title={label} loading="lazy" />
        // eslint-disable-next-line @next/next/no-img-element
        : <a href={url} target="_blank" rel="noopener noreferrer"><img src={url} alt={label} loading="lazy" /></a>}
    </div>
  );
}
