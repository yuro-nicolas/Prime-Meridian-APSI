/** Atom. A small section name with a thin line running beside it. */
export function SectionLabel({ children, onDark = false }) {
  return <div className={`section-label ${onDark ? "section-label--on-dark" : ""}`}>{children}</div>;
}
