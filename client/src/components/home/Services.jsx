import { SectionLabel } from "../ui/SectionLabel";
import "./Services.css";

const SERVICES = [
  {
    title: "Brokerage",
    body: "Buying, selling, and leasing of real estate properties.",
    photo: "/images/hero-neighborhood-800.webp",
  },
  {
    title: "Documentation",
    body: "Transfer of title, extrajudicial settlement, donation, and related documentation.",
    photo: "/images/signing-documents-613.webp",
  },
  {
    title: "Due Diligence",
    body: "Professional assistance in reviewing property and transaction matters.",
    photo: "/images/handshake-model-homes-713.webp",
  },
  {
    title: "Mediation",
    body: "Amicable settlement of real estate disputes through mediation.",
    photo: "/images/handshake-house-key-525.webp",
  },
];

/** Organism. Numbered service cards over darkened photos. Used on Home and About Us. */
export function Services() {
  return (
    <section className="services band band--white">
      <div className="shell">
        <SectionLabel>Services</SectionLabel>
        <h2 className="heading-xl services__title">Everything a property matter needs, in one place.</h2>
        <ol className="services__grid">
          {SERVICES.map((service, i) => (
            <li className="service-card" key={service.title}>
              <img src={service.photo} alt="" loading="lazy" decoding="async" width="600" height="800" />
              <div className="service-card__content">
                <h3 className="service-card__title">{service.title}</h3>
                <p className="service-card__body">{service.body}</p>
                <span className="service-card__number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
