import { COMPANY, isPlaceholder } from "./siteContent";

// The firm's public phone number, shown in the footer and on the
// Contact page. Change it in siteContent.js and every page updates.
export const PHONE = COMPANY.phone;
export const PHONE_HREF = isPlaceholder(PHONE) ? null : `tel:${PHONE.replace(/[^\d+]/g, "")}`;
