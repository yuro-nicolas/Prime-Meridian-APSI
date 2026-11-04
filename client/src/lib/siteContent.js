/* ---------------------------------------------------------
   Facts about the business. Every value marked SAMPLE below is
   temporary text that shows on the live site until the real detail
   replaces it here.

   To hide a fact instead, set it to "[FILL IN: what's missing]". It
   then disappears from the site along with its line. Delete a
   credential instead of filling it in if it doesn't apply.
---------------------------------------------------------- */
// Set to true to see every placeholder highlighted on the site, for
// checking what's still missing. Keep it false on the live site.
export const SHOW_PLACEHOLDERS = false;

export const COMPANY = {
  name: "Prime Meridian Realty",
  established: "20XX", // SAMPLE,
  license: "License No. 0000000", // SAMPLE,
  phone: "0000 000 0000", // SAMPLE. Starting with 0000 keeps it from becoming a call link.,
  email: "hello@example.com", // SAMPLE,
  address: "123 Sample Street, Sample City", // SAMPLE,
  responseTime: "Sample response time", // SAMPLE,
};

export const BROKER = {
  name: "Sample Broker Name", // SAMPLE,
  title: "Sample Title", // SAMPLE,
  bio: "Sample text. The broker's short bio goes here.", // SAMPLE,
  // Path to a portrait in client/public/images, e.g. "/images/broker.webp".
  // Until one is set, the broker sections show the PM mark instead.
  photo: null,
  credentials: [
    "License No. 0000000", // SAMPLE
    "Sample certification", // SAMPLE
    "Sample professional membership", // SAMPLE
    "00 years of experience", // SAMPLE
  ],
};

export function isPlaceholder(value) {
  return typeof value === "string" && value.startsWith("[FILL IN");
}

// Whether a fact should be shown on the site.
export function hasValue(value) {
  return Boolean(value) && (SHOW_PLACEHOLDERS || !isPlaceholder(value));
}

export const BROKER_READY = hasValue(BROKER.name);
export const CREDENTIALS = BROKER.credentials.filter(hasValue);
