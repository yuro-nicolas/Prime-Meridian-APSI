import { Button } from "../ui/Button";
import "./Hero.css";

/** Organism. The Home page's opening: a still photo, headline and two actions. */
export function Hero() {
  return (
    <section className="hero">
      <img
        className="hero__photo"
        src="/images/hero-neighborhood-1280.webp"
        srcSet="/images/hero-neighborhood-800.webp 800w, /images/hero-neighborhood-1280.webp 1280w, /images/hero-neighborhood-1920.webp 1920w"
        sizes="100vw"
        width="1920"
        height="1080"
        alt=""
        fetchPriority="high"
      />
      <div className="hero__scrim" />
      <div className="hero__content">
        <h1 className="hero__title">Buying, selling, or settling a dispute. One broker, start to finish.</h1>
        <p className="hero__lede">
          Prime Meridian Realty helps with property transactions, documentation, title transfer,
          and the amicable settlement of real estate disputes.
        </p>
        <div className="hero__actions">
          <Button to="/listings" variant="on-photo">View listings</Button>
          <Button to="/contact" variant="ghost-on-photo">Contact us</Button>
        </div>
      </div>
    </section>
  );
}
