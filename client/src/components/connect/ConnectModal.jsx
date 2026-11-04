import { useEffect } from "react";
import { InquiryForm } from "./InquiryForm";
import "./ConnectModal.css";

const INTERESTS = ["Selling & Buying", "Selling", "Buying", "Renting", "Other"];

/**
 * Molecule. The "Leave a Message" popup — opened either by
 * FloatingConnect (general inquiry, no property context) or by
 * "Contact about this property" inside ListingDetailBody, via
 * `propertyContext` ({ id, label }). Same backend (POST /inquiries)
 * either way. `size="compact"` renders a smaller card, used for the
 * property-specific case since it sits on top of the listing modal.
 */
export function ConnectModal({ onClose, propertyContext = null, size = "default" }) {
  // Close on Escape.
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="connect-modal__overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`connect-modal ${size === "compact" ? "connect-modal--compact" : ""}`} role="dialog" aria-modal="true" aria-labelledby="connect-modal-title">
        <button className="connect-modal__close" onClick={onClose} aria-label="Close">&times;</button>

        <h3 id="connect-modal-title">Leave a Message</h3>
        {propertyContext && (
          <p className="connect-modal__context">Re: {propertyContext.label}</p>
        )}
        <InquiryForm
          idPrefix={propertyContext ? "cm-property" : "cm"}
          className="connect-modal__form"
          propertyId={propertyContext?.id ?? null}
          interests={propertyContext ? null : INTERESTS}
          placeholder={propertyContext ? `I'd like to know more about ${propertyContext.label}...` : undefined}
          autoFocus
          source={propertyContext ? "property" : "connect"}
        />
      </div>
    </div>
  );
}
