/* ---------------------------------------------------------
   Facts about the business. A value marked [FILL IN: ...] is hidden on
   the site, along with its line, until it's replaced here.
---------------------------------------------------------- */
// Set to true to see every placeholder highlighted on the site, for
// checking what's still missing. Keep it false on the live site.
export const SHOW_PLACEHOLDERS = false;

export const COMPANY = {
  name: "Prime Meridian Realty",
  established: "July 28, 2015",
  license: "[FILL IN: PRC license number]",
  phones: ["0915-901-5498", "0921-785-5494"],
  // The first one is also the contact address on the Privacy Policy.
  emails: ["fsnprimemeridian@gmail.com", "broker.mediator@gmail.com"],
  address: "[FILL IN: office address]",
  responseTime: "[FILL IN: how quickly you usually reply]",
};

export const BROKER = {
  name: "Froilan S. Nicolas",
  title: "Proprietor & Licensed Real Estate Broker",
  // Each entry is a paragraph. The Home page shows only the first.
  bio: [
    "Froilan Sampaga Nicolas is the proprietor of Prime Meridian Realty and a licensed Real Estate Broker, Environmental Planner, Professional Teacher, and accredited mediator.",
    "He is a CAM-ADR Mediator with the Philippine Mediation Center, accredited by the Supreme Court of the Philippines (2016–present), and a Level 2 ADR Practitioner accredited by the Department of Justice – Office for Alternative Dispute Resolution (DOJ–OADR).",
    "His professional experience encompasses real estate practice, alternative dispute resolution, mediation, education, training, and stakeholder engagement.",
    "He has served as a DOJ–OADR Resource Speaker on KP ADR Mediation, including an engagement in Vigan City, equipping barangay officials and practitioners with applied mediation skills.",
    "His leadership experience includes serving as Executive Director of a special task force under the Clark Development Corporation, handling multi-sector negotiations involving government agencies, communities, and private stakeholders.",
    "He is a former President of the Metro Angeles Real Estate Board (MAREB), an officer of CREBA Pampanga, and a YAMAN Cooperative Advocacy Professional Speaker Member.",
  ],
  // Path to a portrait in client/public/images, e.g. "/images/broker.webp".
  // Until one is set, the broker sections show the PM mark instead.
  photo: null,
  credentials: [
    "Licensed Real Estate Broker",
    "Environmental Planner",
    "Professional Teacher",
    "CAM-ADR Mediator — Philippine Mediation Center, accredited by the Supreme Court of the Philippines (2016–present)",
    "Level 2 ADR Practitioner — DOJ–OADR",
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
