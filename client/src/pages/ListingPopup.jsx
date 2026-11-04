import { useCallback } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ListingDetailModal } from "../components/properties/ListingDetailModal";

/**
 * A listing opened from a card, shown as a popup at its own
 * /listings/:id URL, on top of the page it was opened from (see App).
 * Closing goes back one step in the browser's history, so the phone's
 * back button and the X do the same thing.
 */
export function ListingPopup() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const openedFrom = location.state?.backgroundLocation;

  const close = useCallback(() => {
    // With nothing to go back to, such as a restored tab, go there directly.
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate(openedFrom, { replace: true });
  }, [navigate, openedFrom]);

  return <ListingDetailModal propertyId={id} onClose={close} />;
}
