import { BROKER, BROKER_READY, hasValue } from "../../lib/siteContent";
import { Button } from "../ui/Button";
import { Content } from "../ui/Content";
import { SectionLabel } from "../ui/SectionLabel";
import { BrokerPortrait } from "./BrokerPortrait";
import "./BrokerTeaser.css";

/**
 * Organism. A short introduction to the broker, linking to About Us.
 * Hidden until the broker's name and photo are set in siteContent.js.
 */
export function BrokerTeaser() {
  if (!BROKER_READY) return null;

  return (
    <section className="section--spaced">
      <div className="shell">
        <SectionLabel>Your broker</SectionLabel>
        <div className="broker-teaser">
          <BrokerPortrait />
          <div>
            <h2 className="heading-xl"><Content value={BROKER.name} /></h2>
            {hasValue(BROKER.title) && <p className="broker-teaser__title"><Content value={BROKER.title} /></p>}
            {hasValue(BROKER.bio[0]) && <p className="broker-teaser__bio"><Content value={BROKER.bio[0]} /></p>}
            <Button to="/about-us" variant="ghost">More about us</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
