import { SectionLabel } from "../ui/SectionLabel";
import "./Process.css";

const STEPS = [
  { title: "Viewing", body: "Find the right property and see it in person, with someone who can answer your questions." },
  { title: "Negotiation", body: "Get guidance through offers and negotiation." },
  { title: "Documentation", body: "Get help with the paperwork a property transaction involves." },
  { title: "Closing and title transfer", body: "See the transaction through closing, title transfer and final documentation." },
];

/** Organism. The steps of a transaction, on a dark panel. */
export function Process() {
  return (
    <section className="process band band--dark">
      <div className="shell">
        <SectionLabel onDark>How it works</SectionLabel>
        <h2 className="heading-xl process__title">From first viewing to final document.</h2>
        <ol className="process__steps">
          {STEPS.map((step, i) => (
            <li className="process__step" key={step.title}>
              <span className="process__number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="process__step-title">{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
