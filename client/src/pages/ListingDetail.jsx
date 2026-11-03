import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useProperty } from "../hooks/useProperty";
import { propertyName } from "../lib/api";
import { ListingDetailBody } from "../components/properties/ListingDetailBody";
import { Button } from "../components/ui/Button";

export function ListingDetail() {
  const { id } = useParams();
  const { property, status, error } = useProperty(id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!property) return undefined;
    const previous = document.title;
    document.title = `${propertyName(property)} | Prime Meridian Realty`;
    return () => { document.title = previous; };
  }, [property]);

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

        {status === "ready" && property && <ListingDetailBody key={property.id} property={property} />}
      </div>
    </section>
  );
}
