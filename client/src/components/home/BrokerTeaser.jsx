import { BROKER } from "../../lib/siteContent";
import { Button } from "../ui/Button";
import { Content } from "../ui/Content";
import { SectionLabel } from "../ui/SectionLabel";
import { BrokerPortrait } from "./BrokerPortrait";
import "./BrokerTeaser.css";

/** Organism. A short introduction to the broker, linking to About Us. */
export function BrokerTeaser() {
  return (
    <section className="section--spaced">
      <div className="shell">
        <SectionLabel>Your broker</SectionLabel>
        <div className="broker-teaser">
          <BrokerPortrait />
          <div>
            <h2 className="heading-xl"><Content value={BROKER.name} /></h2>
            <p className="broker-teaser__title"><Content value={BROKER.title} /></p>
            <p className="broker-teaser__bio"><Content value={BROKER.bio} /></p>
            <Button to="/about-us" variant="ghost">More about us</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
