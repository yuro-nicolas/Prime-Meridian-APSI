import { COMPANY, isPlaceholder } from "./siteContent";

// The firm's public phone number, shown in the footer and on the
// Contact page. Change it in siteContent.js and every page updates.
export const PHONE = COMPANY.phone;
// No call link, and no "call us" in error messages, until the number is real.
export const PHONE_HREF = isPlaceholder(PHONE) || PHONE.startsWith("0000") ? null : `tel:${PHONE.replace(/[^\d+]/g, "")}`;
