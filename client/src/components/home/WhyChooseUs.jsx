import { SectionLabel } from "../ui/SectionLabel";
import "./WhyChooseUs.css";

const REASONS = [
  {
    title: "One point of contact",
    body: "Every listing, offer, and conflict runs through one point of contact from start to finish, so you're never handed off partway through.",
  },
  {
    title: "Market expertise",
    body: "With a strong understanding of the market, we help clients make informed decisions.",
  },
  {
    title: "Seamless transactions",
    body: "From property viewing and negotiation to documentation and closing, we make the process smooth and straightforward.",
  },
  {
    title: "Support when a deal goes sideways",
    body: "Boundary disagreements, contract disputes, and post-closing conflicts, mediated by a broker who understands the transaction itself.",
  },
];

/** Organism. Why a client would choose Prime Meridian, beside a photo. */
export function WhyChooseUs() {
  return (
    <section className="why section--spaced">
      <div className="shell">
        <SectionLabel>Why Prime Meridian</SectionLabel>
        <div className="why__grid">
          <div>
            <h2 className="heading-xl">More than a transaction. A broker who stays with it.</h2>
            <div className="why__photo">
              <img
                src="/images/neighborhood-dusk-1600.webp"
                srcSet="/images/neighborhood-dusk-800.webp 800w, /images/neighborhood-dusk-1600.webp 1600w"
                sizes="(max-width: 900px) 100vw, 600px"
                alt="A residential neighborhood seen from above at dusk"
                loading="lazy"
                decoding="async"
                width="1600"
                height="900"
              />
            </div>
          </div>
          <ul className="why__list">
            {REASONS.map((reason) => (
              <li className="why__item" key={reason.title}>
                <h3 className="why__item-title">{reason.title}</h3>
                <p>{reason.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
