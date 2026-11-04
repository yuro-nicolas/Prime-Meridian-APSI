import { Link, useLocation } from "react-router-dom";
import { fmtArea, fmtPrice, propertyLocation, propertyName, parsePhotoUrls, photoUrl } from "../../lib/api";
import { HouseIllustration } from "../ui/HouseIllustration";
import { StatusBadge } from "../ui/StatusBadge";
import "./PropertyCard.css";

function plural(count, word) {
  return `${count} ${word}${Number(count) === 1 ? "" : "s"}`;
}

/**
 * Molecule. One property, rendered identically wherever it appears
 * (Home's featured listings, the Listings grid). A click opens the
 * listing as a popup at its own URL (see App). Opening it in a new tab
 * goes to the full page. Details a listing doesn't have are left out
 * rather than shown empty.
 */
export function PropertyCard({ property: p }) {
  const currentPage = useLocation();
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

  return (
    <Link to={`/listings/${p.id}`} state={{ backgroundLocation: currentPage }} className="card">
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
