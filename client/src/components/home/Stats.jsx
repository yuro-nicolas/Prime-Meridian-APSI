import { STATS } from "../../lib/siteContent";
import { Content } from "../ui/Content";
import { SectionLabel } from "../ui/SectionLabel";
import "./Stats.css";

/** Organism. Stat cards, filled in from siteContent.js. Used on Home and About Us. */
export function Stats() {
  if (STATS.length === 0) return null;

  return (
    <section className="stats">
      <div className="shell">
        <SectionLabel>At a glance</SectionLabel>
        <dl className="stats__grid">
          {STATS.map((stat) => (
            <div className="stat-card" key={stat.label}>
              <dt className="stat-card__label">{stat.label}</dt>
              <dd className="stat-card__value"><Content value={stat.value} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
