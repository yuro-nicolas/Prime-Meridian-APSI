import { useCallback, useState } from "react";
import { useProperties } from "../hooks/useProperties";
import { PropertyCard } from "../components/properties/PropertyCard";
import { ListingDetailModal } from "../components/properties/ListingDetailModal";
import { FilterBar } from "../components/properties/FilterBar";
import { PUBLIC_STATUSES, CATEGORIES } from "../components/properties/propertyFormConstants";
import { SectionLabel } from "../components/ui/SectionLabel";
import "./Listings.css";

const POLL_MS = 45000;

const DEFAULT_FILTERS = { status: "all", category: "all", minPrice: "", maxPrice: "", sort: "default" };

export function Listings() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewingId, setViewingId] = useState(null);
  const closeListing = useCallback(() => setViewingId(null), []);

  const query = {};
  if (filters.status !== "all") query.status = filters.status;
  if (filters.category !== "all") query.category = filters.category;
  if (filters.minPrice) query.minPrice = filters.minPrice;
  if (filters.maxPrice) query.maxPrice = filters.maxPrice;
  if (filters.sort !== "default") query.sort = filters.sort;

  const { properties, status: loadStatus } = useProperties(query, { pollMs: POLL_MS });

  // Category tabs come from every public listing, not the filtered
  // results, and only categories that have a listing get a tab.
  const { properties: everyListing } = useProperties({}, { pollMs: POLL_MS });
  const used = new Set(everyListing.map((p) => p.category));
  const tabs = CATEGORIES.filter((c) => used.has(c));

  function set(field, value) {
    setFilters((f) => ({ ...f, [field]: value }));
  }

  return (
    <section className="section listings-page">
      <div className="shell">
        <SectionLabel>Listings</SectionLabel>
        <h1 className="heading-xl listings-page__title">Available properties</h1>

        {tabs.length > 0 && (
          <div className="category-tabs" role="group" aria-label="Filter by category">
            {["all", ...tabs].map((c) => (
              <button
                key={c}
                type="button"
                className={`category-tab ${filters.category === c ? "is-active" : ""}`}
                aria-pressed={filters.category === c}
                onClick={() => set("category", c)}
              >
                {c === "all" ? "All properties" : c}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className="btn btn--ghost listings-page__filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="listing-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          {filtersOpen ? "Hide filters" : "Filters"}
        </button>

        <div id="listing-filters" className={`listings-page__filters ${filtersOpen ? "is-open" : ""}`}>
          <FilterBar
            statusOptions={PUBLIC_STATUSES}
            status={filters.status} onStatusChange={(v) => set("status", v)}
            showCategory={false}
            minPrice={filters.minPrice} onMinPriceChange={(v) => set("minPrice", v)}
            maxPrice={filters.maxPrice} onMaxPriceChange={(v) => set("maxPrice", v)}
            sort={filters.sort} onSortChange={(v) => set("sort", v)}
            onClear={() => setFilters(DEFAULT_FILTERS)}
          />
        </div>

        <p className="listings-page__count" role="status">
          {loadStatus === "ready" && `${properties.length} ${properties.length === 1 ? "property" : "properties"}`}
        </p>

        {loadStatus === "loading" && <div className="empty">Loading listings…</div>}
        {loadStatus === "error" && <div className="empty empty--error">We couldn't load the listings. Please try again shortly.</div>}
        {loadStatus === "ready" && properties.length === 0 && (
          <div className="empty">No properties match those filters.</div>
        )}
        {loadStatus === "ready" && properties.length > 0 && (
          <div className="listing-grid">
            {properties.map((p) => <PropertyCard key={p.id} property={p} onView={setViewingId} />)}
          </div>
        )}
      </div>

      {viewingId && <ListingDetailModal propertyId={viewingId} onClose={closeListing} />}
    </section>
  );
}
