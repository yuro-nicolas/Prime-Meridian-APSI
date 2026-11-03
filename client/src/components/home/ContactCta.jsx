import { Button } from "../ui/Button";
import "./ContactCta.css";

/** Organism. The closing call to action over a darkened photo. Used on Home and About Us. */
export function ContactCta() {
  return (
    <section className="contact-cta">
      <img
        src="/images/neighborhood-dusk-1600.webp"
        srcSet="/images/neighborhood-dusk-800.webp 800w, /images/neighborhood-dusk-1600.webp 1600w"
        sizes="100vw"
        alt=""
        loading="lazy"
        decoding="async"
        width="1600"
        height="900"
      />
      <div className="contact-cta__content">
        <h2 className="heading-xl contact-cta__title">Ready to talk about a property?</h2>
        <p className="contact-cta__body">
          Whether you're listing a property, searching for the right one, or need a steady hand
          through a dispute, we're ready to help.
        </p>
        <div className="contact-cta__actions">
          <Button to="/contact" variant="on-photo">Contact us</Button>
          <Button to="/listings" variant="ghost-on-photo">View listings</Button>
        </div>
      </div>
    </section>
  );
}
