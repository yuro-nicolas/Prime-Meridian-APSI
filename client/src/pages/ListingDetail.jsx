import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useProperty } from "../hooks/useProperty";
import { useProperties } from "../hooks/useProperties";
import { propertyName } from "../lib/api";
import { ListingDetailBody } from "../components/properties/ListingDetailBody";
import { PropertyCard } from "../components/properties/PropertyCard";
import { Button } from "../components/ui/Button";
import { SectionLabel } from "../components/ui/SectionLabel";

const SIMILAR_SHOWN = 3;

export function ListingDetail() {
  const { id } = useParams();
  const { property, status, error } = useProperty(id);
  const { properties } = useProperties({});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!property) return undefined;
    const previous = document.title;
    document.title = `${propertyName(property)} | Prime Meridian Realty`;
    return () => { document.title = previous; };
  }, [property]);

  // Same-category listings first, then any others to fill the row.
  const others = properties.filter((p) => String(p.id) !== String(id));
  const similar = [
    ...others.filter((p) => property?.category && p.category === property.category),
    ...others.filter((p) => !property?.category || p.category !== property.category),
  ].slice(0, SIMILAR_SHOWN);

  return (
    <section className="section">
      <div className="shell">
        <Link to="/listings" className="detail__back">&larr; Back to listings</Link>

        {status === "loading" && <div className="empty">Loading listing…</div>}

        {status === "error" && error?.status === 404 && (
          <div className="empty">
            <h1 className="detail__not-found">Listing not found</h1>
            <Button to="/listings" variant="ghost">Back to listings</Button>
          </div>
        )}
        {status === "error" && error?.status !== 404 && (
          <div className="empty empty--error">We couldn't load this listing. Please try again shortly.</div>
        )}

        {status === "ready" && property && (
          <>
            <ListingDetailBody key={property.id} property={property} />
            {similar.length > 0 && (
              <div className="detail__similar">
                <SectionLabel>More listings</SectionLabel>
                <div className="listing-grid">
                  {similar.map((p) => <PropertyCard key={p.id} property={p} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
