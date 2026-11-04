import { useEffect, useRef } from "react";
import { useProperty } from "../../hooks/useProperty";
import { propertyName } from "../../lib/api";
import { ListingDetailBody } from "./ListingDetailBody";
import "./ListingDetailModal.css";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The popup that opens when a property card is clicked, at the
 * listing's own URL. A shared link to that URL shows the full page
 * instead. `onClose` must be a stable function (useCallback), so this
 * Escape listener stays registered ahead of the message form's.
 */
export function ListingDetailModal({ propertyId, onClose }) {
  const { property, status, error } = useProperty(propertyId);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!property) return undefined;
    const previous = document.title;
    document.title = `${propertyName(property)} | Prime Meridian Realty`;
    return () => { document.title = previous; };
  }, [property]);

  // Move focus into the popup, and back to the card when it closes.
  useEffect(() => {
    const previous = document.activeElement;
    dialogRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      // The full screen photo view handles its own keys.
      if (document.querySelector(".lightbox")) return;

      // The message form can open on top of this popup. While it's
      // open, it owns the keyboard: Escape closes only the form.
      const form = document.querySelector(".connect-modal");

      if (e.key === "Escape") {
        if (!form) onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const scope = form || dialogRef.current;
      const items = scope ? [...scope.querySelectorAll(FOCUSABLE)] : [];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !scope.contains(active) || active === dialogRef.current;

      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="listing-modal__overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={dialogRef}
        className="listing-modal"
        role="dialog"
        aria-modal="true"
        aria-label={property ? propertyName(property) : "Property details"}
        tabIndex={-1}
      >
        <button type="button" className="listing-modal__close" onClick={onClose} aria-label="Close">&times;</button>

        <div className="listing-modal__scroll">
          {status === "loading" && <div className="empty">Loading listing…</div>}
          {status === "error" && error?.status === 404 && <div className="empty">Listing not found</div>}
          {status === "error" && error?.status !== 404 && (
            <div className="empty empty--error">We couldn't load this listing. Please try again shortly.</div>
          )}
          {status === "ready" && property && <ListingDetailBody key={property.id} property={property} inModal />}
        </div>
      </div>
    </div>
  );
}
