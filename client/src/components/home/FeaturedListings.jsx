import { useCallback, useState } from "react";
import { useProperties } from "../../hooks/useProperties";
import { PropertyCard } from "../properties/PropertyCard";
import { ListingDetailModal } from "../properties/ListingDetailModal";
import { Button } from "../ui/Button";
import { SectionLabel } from "../ui/SectionLabel";
import "./FeaturedListings.css";

// Background refresh for pages left open in a tab — invisible to the
// person browsing (see useProperties.js), just keeps listings from
// going stale without anyone having to hit reload.
const POLL_MS = 45000;
const SHOWN = 6;

/** Organism. The Home page's latest active listings, linking through to the full list. */
export function FeaturedListings() {
  const { properties, status } = useProperties({}, { pollMs: POLL_MS });
  const [viewingId, setViewingId] = useState(null);
  const closeListing = useCallback(() => setViewingId(null), []);
  const active = properties.filter((p) => p.status !== "Sold" && p.status !== "Rented" && p.status !== "Leased");

  return (
    <section className="section--spaced featured">
      <div className="shell">
        <SectionLabel>Listings</SectionLabel>
        <div className="featured__head">
          <h2 className="heading-xl">Properties available now</h2>
          <Button to="/listings" variant="ghost" className="featured__all">See all listings</Button>
        </div>

        {status === "loading" && <div className="empty">Loading listings…</div>}
        {status === "error" && <div className="empty empty--error">We couldn't load the listings. Please try again shortly.</div>}
        {status === "ready" && active.length === 0 && (
          <div className="empty">No active listings right now.</div>
        )}
        {status === "ready" && active.length > 0 && (
          <div className="listing-grid">
            {active.slice(0, SHOWN).map((p) => (
              <div className="card-slot" key={p.id}><PropertyCard property={p} onView={setViewingId} /></div>
            ))}
          </div>
        )}
      </div>

      {viewingId && <ListingDetailModal propertyId={viewingId} onClose={closeListing} />}
    </section>
  );
}
