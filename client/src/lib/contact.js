import { COMPANY, hasValue, isPlaceholder } from "./siteContent";

function telLink(number) {
  const digits = number.replace(/\D/g, "");
  return `tel:${digits.startsWith("0") ? `+63${digits.slice(1)}` : `+${digits}`}`;
}

// The firm's public phone numbers and emails, shown across the site.
// Change them in siteContent.js and every page updates.
export const PHONES = COMPANY.phones.filter(hasValue).map((number) => ({
  number,
  href: isPlaceholder(number) ? null : telLink(number),
}));
export const EMAILS = COMPANY.emails.filter(hasValue).map((address) => ({
  address,
  href: isPlaceholder(address) ? null : `mailto:${address}`,
}));
