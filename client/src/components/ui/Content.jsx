import { isPlaceholder } from "../../lib/siteContent";

/** Atom. Shows a fact from siteContent.js, highlighted if it's still a placeholder. */
export function Content({ value }) {
  if (isPlaceholder(value)) return <mark className="fill-in">{value}</mark>;
  return value;
}
