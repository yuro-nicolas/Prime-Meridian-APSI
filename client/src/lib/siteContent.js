/* ---------------------------------------------------------
   Facts about the business. Anything still marked [FILL IN: ...]
   shows highlighted on the site until you replace it here. Delete a
   stat or credential instead of filling it in if it doesn't apply.
---------------------------------------------------------- */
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

export const STATS = [
  { label: "Years in practice", value: "[FILL IN: number of years]" },
  { label: "Properties sold or leased", value: "[FILL IN: number of properties]" },
  { label: "Disputes mediated", value: "[FILL IN: number of disputes]" },
];

export function isPlaceholder(value) {
  return typeof value === "string" && value.startsWith("[FILL IN");
}
