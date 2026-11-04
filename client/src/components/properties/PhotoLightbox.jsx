import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { photoUrl } from "../../lib/api";
import "./PhotoLightbox.css";

const FULL_WIDTH = 2000;
const SWIPE_DISTANCE = 50;

/**
 * Molecule. Shows a listing's photos full screen. Switch photos with
 * the arrows, the arrow keys, or a swipe on a phone. Close with the X,
 * Escape, or a click outside the photo. It renders on <body> so it
 * covers everything, including the listing popup.
 */
export function PhotoLightbox({ photos, index, name, onIndexChange, onClose }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const rootRef = useRef(null);
  const closeRef = useRef(null);
  const swipeStart = useRef(null);

  const count = photos.length;
  const url = photoUrl(photos[index], FULL_WIDTH);
  const previous = () => onIndexChange(index === 0 ? count - 1 : index - 1);
  const next = () => onIndexChange(index === count - 1 ? 0 : index + 1);

  // Move focus in and stop the page behind from scrolling, then put
  // both back on close.
  useEffect(() => {
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && count > 1) {
        onIndexChange(index === 0 ? count - 1 : index - 1);
      } else if (e.key === "ArrowRight" && count > 1) {
        onIndexChange(index === count - 1 ? 0 : index + 1);
      } else if (e.key === "Tab") {
        const buttons = [...rootRef.current.querySelectorAll("button")];
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [index, count, onIndexChange, onClose]);

  // Load the neighboring photos early, so switching feels instant.
  useEffect(() => {
    if (count < 2) return;
    for (const i of [(index + 1) % count, (index - 1 + count) % count]) {
      new Image().src = photoUrl(photos[i], FULL_WIDTH);
    }
  }, [index, count, photos]);

  function onTouchStart(e) {
    swipeStart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }

  function onTouchEnd(e) {
    const start = swipeStart.current;
    swipeStart.current = null;
    // While someone is pinch-zoomed in, a drag moves around the photo.
    const zoomedIn = (window.visualViewport?.scale ?? 1) > 1.01;
    if (!start || zoomedIn || count < 2) return;
    const x = e.changedTouches[0].clientX - start.x;
    const y = e.changedTouches[0].clientY - start.y;
    if (Math.abs(x) < SWIPE_DISTANCE || Math.abs(x) <= Math.abs(y)) return;
    if (x < 0) next();
    else previous();
  }

  return createPortal(
    <div
      ref={rootRef}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Photos of ${name}`}
      onClick={(e) => { if (!e.target.closest("img, button")) onClose(); }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="lightbox__bar">
        {count > 1 && <div className="lightbox__count" aria-live="polite">Photo {index + 1} of {count}</div>}
        <button ref={closeRef} type="button" className="lightbox__btn lightbox__close" onClick={onClose} aria-label="Close full screen view">
          &times;
        </button>
      </div>

      <div className="lightbox__stage">
        {failedUrl === url
          ? <p className="lightbox__error">This photo couldn't be loaded.</p>
          : <img key={url} src={url} alt={`${name}, photo ${index + 1} of ${count}`} onError={() => setFailedUrl(url)} />}
      </div>

      {count > 1 && (
        <>
          <button type="button" className="lightbox__btn lightbox__nav lightbox__nav--prev" onClick={previous} aria-label="Previous photo">
            &#8592;
          </button>
          <button type="button" className="lightbox__btn lightbox__nav lightbox__nav--next" onClick={next} aria-label="Next photo">
            &#8594;
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
