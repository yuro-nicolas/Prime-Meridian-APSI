import { useLayoutEffect } from "react";
import { useNavigationType } from "react-router-dom";

/**
 * Jumps the window back to the top whenever the page changes, so a
 * nav click never lands you halfway down the new page.
 *
 * - Back/forward (POP) is left alone, so the browser can put you back
 *   where you were on the previous page.
 * - Links to a #section are left alone, so they can scroll to it.
 * - "instant" overrides the smooth scrolling set on <html> in base.css;
 *   an animated scroll up the new page would look like a glitch.
 */
export function ScrollToTop({ pathname, hash }) {
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType === "POP" || hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    // Only a change of page should trigger this. navigationType is left
    // out on purpose: opening a listing popup is a PUSH that keeps the
    // same page underneath, and must not scroll that page to the top.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);

  return null;
}
