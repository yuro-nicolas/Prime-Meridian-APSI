/* ---------------------------------------------------------
   Facts about the business. Anything still marked [FILL IN: ...] is
   hidden on the site, along with its line, until you replace it here.
   The broker sections stay hidden until both name and photo are set.
   Delete a credential instead of filling it in if it doesn't apply.
---------------------------------------------------------- */
// Set to true to see every placeholder highlighted on the site, for
// checking what's still missing. Keep it false on the live site.
export const SHOW_PLACEHOLDERS = false;

export const COMPANY = {
  name: "Prime Meridian Realty",
  established: "[FILL IN: date established]",
  license: "[FILL IN: license details]",
  phone: "[FILL IN: phone number]",
  email: "[FILL IN: contact email]",
  address: "[FILL IN: office address]",
  responseTime: "[FILL IN: how quickly you usually reply]",
};

export const BROKER = {
  name: "[FILL IN: broker's name]",
  title: "[FILL IN: broker's title]",
  bio: "[FILL IN: a short bio, in the broker's own words]",
  // Path to a portrait in client/public/images, e.g. "/images/broker.webp".
  photo: null,
  credentials: [
    "[FILL IN: license number]",
    "[FILL IN: certifications]",
    "[FILL IN: professional memberships]",
    "[FILL IN: years of experience]",
  ],
};

export function isPlaceholder(value) {
  return typeof value === "string" && value.startsWith("[FILL IN");
}

// Whether a fact should be shown on the site.
export function hasValue(value) {
  return Boolean(value) && (SHOW_PLACEHOLDERS || !isPlaceholder(value));
}

export const BROKER_READY = SHOW_PLACEHOLDERS || (hasValue(BROKER.name) && Boolean(BROKER.photo));
export const CREDENTIALS = BROKER.credentials.filter(hasValue);
