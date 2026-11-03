import { Link } from "react-router-dom";
import { fmtArea, fmtPrice, propertyLocation, propertyName, parsePhotoUrls, photoUrl } from "../../lib/api";
import { HouseIllustration } from "../ui/HouseIllustration";
import { StatusBadge } from "../ui/StatusBadge";
import "./PropertyCard.css";

function plural(count, word) {
  return `${count} ${word}${Number(count) === 1 ? "" : "s"}`;
}

/**
 * Molecule. One property, rendered identically wherever it appears
 * (Home's featured listings, the Listings grid). A plain click calls
 * `onView`, which opens the popup. The card stays a real link to the
 * property's own page, so opening it in a new tab still works. Details
 * a listing doesn't have are left out rather than shown empty.
 */
export function PropertyCard({ property: p, onView }) {
  const photos = parsePhotoUrls(p.photo_urls);
  const price = fmtPrice(p.price);
  const name = propertyName(p);
  const location = propertyLocation(p);
  const type = p.property_type || p.category;
  const facts = [
    p.beds ? plural(p.beds, "bed") : null,
    p.baths ? plural(p.baths, "bath") : null,
    fmtArea(p.floor_area_sqm) || fmtArea(p.lot_area_sqm),
  ].filter(Boolean);

  function handleClick(e) {
    if (!onView || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onView(p.id);
  }

  return (
    <Link to={`/listings/${p.id}`} className="card" onClick={handleClick}>
      <div className="card__figure">
        {photos[0]
          ? <img src={photoUrl(photos[0], 800)} alt="" loading="lazy" decoding="async" width="800" height="600" />
          : <HouseIllustration style={p.style} decorative />}
        {p.status && <span className="card__status"><StatusBadge status={p.status} /></span>}
      </div>
      <div className="card__body">
        <div className="card__price">{price || "Price on request"}</div>
        <h3 className="card__name">{name}</h3>
        {location && <div className="card__location">{location}</div>}
        {(facts.length > 0 || type) && (
          <ul className="card__facts">
            {facts.map((f) => <li key={f}>{f}</li>)}
            {type && <li className="card__type">{type}</li>}
          </ul>
        )}
      </div>
    </Link>
  );
}
