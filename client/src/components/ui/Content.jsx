import { isPlaceholder, SHOW_PLACEHOLDERS } from "../../lib/siteContent";

/**
 * Atom. Shows a fact from siteContent.js. A placeholder shows nothing,
 * unless SHOW_PLACEHOLDERS is on, when it's highlighted.
 */
export function Content({ value }) {
  if (isPlaceholder(value)) return SHOW_PLACEHOLDERS ? <mark className="fill-in">{value}</mark> : null;
  return value;
}
