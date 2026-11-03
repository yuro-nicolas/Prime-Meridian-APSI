import { BROKER } from "../../lib/siteContent";
import { Content } from "../ui/Content";
import "./BrokerPortrait.css";

/** Atom. The broker's photo, or a marked placeholder until one is set in siteContent.js. */
export function BrokerPortrait() {
  return (
    <div className="broker-portrait">
      {BROKER.photo
        ? <img src={BROKER.photo} alt={BROKER.name} loading="lazy" decoding="async" />
        : <Content value="[FILL IN: broker's photo]" />}
    </div>
  );
}
