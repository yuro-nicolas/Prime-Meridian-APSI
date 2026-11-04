import { useCallback, useState } from "react";
import { fmtArea, fmtPrice, propertyLocation, propertyName, parsePhotoUrls, parseFeatures, photoUrl } from "../../lib/api";
import { PHONES } from "../../lib/contact";
import { Content } from "../ui/Content";
import { StatusBadge } from "../ui/StatusBadge";
import { ConnectModal } from "../connect/ConnectModal";
import { HouseIllustration } from "../ui/HouseIllustration";
import { PhotoLightbox } from "./PhotoLightbox";
import "./ListingDetailBody.css";

/**
 * A property's content: photos, price, key details, description, links
 * and a contact card. Shared by the popup (ListingDetailModal) and the
 * /listings/:id page used for direct links. Details a listing doesn't
 * have are left out rather than shown empty.
 */
export function ListingDetailBody({ property: p, inModal = false }) {
  const Title = inModal ? "h2" : "h1";
  const Heading = inModal ? "h3" : "h2";
  const photos = parsePhotoUrls(p.photo_urls);
  const features = parseFeatures(p.other_features);
  const [activePhoto, setActivePhoto] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const closeFullScreen = useCallback(() => setFullScreen(false), []);
  const price = fmtPrice(p.price) || "Price on request";
  const name = propertyName(p);
  const location = propertyLocation(p);

  const facts = [
    p.beds ? { label: "Bedrooms", value: p.beds } : null,
    p.baths ? { label: "Bathrooms", value: p.baths } : null,
    fmtArea(p.floor_area_sqm) ? { label: "Floor area", value: fmtArea(p.floor_area_sqm) } : null,
    fmtArea(p.lot_area_sqm) ? { label: "Lot area", value: fmtArea(p.lot_area_sqm) } : null,
    p.property_type ? { label: "Type", value: p.property_type } : null,
    p.category ? { label: "Category", value: p.category } : null,
    p.property_code ? { label: "Reference", value: p.property_code } : null,
  ].filter(Boolean);

  return (
    <article className="detail">
      <div className="detail__gallery">
        <div className="detail__figure">
          {photos.length > 0
            ? (
              <button
                type="button"
                className="detail__zoom"
                onClick={() => setFullScreen(true)}
                aria-label={`View photo ${activePhoto + 1} of ${photos.length} full screen`}
              >
                <img src={photoUrl(photos[activePhoto], 1400)} alt="" width="1280" height="720" />
                <span className="detail__zoom-hint" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </svg>
                  Full screen
                </span>
              </button>
            )
            : <HouseIllustration style={p.style} />}
          {p.status && <span className="detail__status"><StatusBadge status={p.status} /></span>}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                className="detail__photo-nav detail__photo-nav--prev"
                onClick={() => setActivePhoto((i) => (i === 0 ? photos.length - 1 : i - 1))}
                aria-label="Previous photo"
              >
                &#8592;
              </button>
              <button
                type="button"
                className="detail__photo-nav detail__photo-nav--next"
                onClick={() => setActivePhoto((i) => (i === photos.length - 1 ? 0 : i + 1))}
                aria-label="Next photo"
              >
                &#8594;
              </button>
            </>
          )}
        </div>
        {photos.length > 1 && (
          <div className="detail__thumbs">
            {photos.map((url, i) => (
              <button
                key={url}
                type="button"
                className={`detail__thumb ${i === activePhoto ? "is-active" : ""}`}
                onClick={() => setActivePhoto(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === activePhoto}
              >
                <img src={photoUrl(url, 200)} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
      </div>

      <header className="detail__head">
        <div>
          <Title className="detail__name">{name}</Title>
          {location && <p className="detail__location">{location}</p>}
        </div>
        <div className="detail__price">{price}</div>
      </header>

      {facts.length > 0 && (
        <dl className="facts">
          {facts.map((f) => (
            <div className="facts__item" key={f.label}>
              <dt className="facts__label">{f.label}</dt>
              <dd className="facts__value">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="detail__columns">
        <div className="detail__main">
          {p.description && (
            <section>
              <Heading className="detail__heading">About this property</Heading>
              <p className="detail__desc">{p.description}</p>
            </section>
          )}
          {features.length > 0 && (
            <section>
              <Heading className="detail__heading">Features</Heading>
              <ul className="detail__features">
                {features.map((f) => <li key={f} className="detail__feature-tag">{f}</li>)}
              </ul>
            </section>
          )}
          {p.other_info && (
            <section>
              <Heading className="detail__heading">Good to know</Heading>
              <p className="detail__desc">{p.other_info}</p>
            </section>
          )}
          {(p.map_url || p.video_url) && (
            <div className="detail__links">
              {p.map_url && (
                <a href={p.map_url} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                  View on Google Maps
                </a>
              )}
              {p.video_url && (
                <a href={p.video_url} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                  Watch video
                </a>
              )}
            </div>
          )}
        </div>

        <aside className="detail__contact" aria-label="Contact about this property">
          <Heading className="detail__contact-title">Interested in this property?</Heading>
          <p className="detail__contact-price">{price}</p>
          <button type="button" className="btn btn--primary detail__contact-btn" onClick={() => setShowContact(true)}>
            Contact about this property
          </button>
          {PHONES.length > 0 && (
            <p className="detail__contact-phone">
              Or call{" "}
              {PHONES.map(({ number, href }, i) => (
                <span key={number}>
                  {i > 0 && " or "}
                  {href ? <a href={href}>{number}</a> : <Content value={number} />}
                </span>
              ))}
            </p>
          )}
        </aside>
      </div>

      {fullScreen && (
        <PhotoLightbox
          photos={photos}
          index={activePhoto}
          name={name}
          onIndexChange={setActivePhoto}
          onClose={closeFullScreen}
        />
      )}

      {showContact && (
        <ConnectModal
          onClose={() => setShowContact(false)}
          propertyContext={{ id: p.id, label: name }}
          size="compact"
        />
      )}
    </article>
  );
}
