import { BROKER } from "../../lib/siteContent";
import "./BrokerPortrait.css";

/** Atom. The broker's photo, or the PM mark until one is set in siteContent.js. */
export function BrokerPortrait() {
  return (
    <div className="broker-portrait">
      {BROKER.photo
        ? <img src={BROKER.photo} alt={BROKER.name} loading="lazy" decoding="async" />
        : <span className="broker-portrait__mark" aria-hidden="true">PM</span>}
    </div>
  );
}
