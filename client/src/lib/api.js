/* ---------------------------------------------------------
   API layer — talks to the Express + PostgreSQL backend.
   API_BASE comes from Vite's env system so it can differ
   between local dev and a deployed build without touching code.
   Set VITE_API_BASE in a .env file (see .env.example).
---------------------------------------------------------- */
export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

const TOKEN_KEY = "pm-admin-token";

export function getAdminToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}
function setAdminToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}
function clearAdminToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

// An admin login can end at any time: logins live in the server's memory,
// so every deploy or restart clears them. AdminGate listens for these and
// asks for the password again without leaving the page.
const SESSION_ENDED = "pm-admin-session-ended";
const LOGIN_RESTORED = "pm-admin-login-restored";
const LOGGED_OUT = "pm-admin-logged-out";

function subscribe(eventName, handler) {
  window.addEventListener(eventName, handler);
  return () => window.removeEventListener(eventName, handler);
}
export const onSessionEnded = (handler) => subscribe(SESSION_ENDED, handler);
export const onLoginRestored = (handler) => subscribe(LOGIN_RESTORED, handler);
export const onLoggedOut = (handler) => subscribe(LOGGED_OUT, handler);
export const notifyLoginRestored = () => window.dispatchEvent(new Event(LOGIN_RESTORED));

async function apiRequest(path, options = {}) {
  const token = getAdminToken();
  const res = await fetch(API_BASE + path, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let fields = null;
    let code = null;
    try {
      const body = await res.json();
      if (body.error) message = body.error;
      if (body.fields) fields = body.fields;
      if (body.code) code = body.code;
    } catch {
      /* response wasn't JSON — keep the generic message */
    }
    // /admin/login's 401 means a wrong password, which is a different thing.
    if (res.status === 401 && !path.startsWith("/admin/")) {
      clearAdminToken();
      window.dispatchEvent(new Event(SESSION_ENDED));
      message = "Your login has ended. Log in again, then try once more.";
    }
    const err = new Error(message);
    err.status = res.status;
    err.fields = fields;
    err.code = code;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Admin login/logout. The token is checked server-side on every
  // admin-only route (see server/middleware/adminAuth.js) — this
  // replaces the old client-side-only passcode.
  adminLogin: async (username, password) => {
    const { token } = await apiRequest("/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    setAdminToken(token);
    return token;
  },
  // The page leaves straight away, without waiting on the server.
  adminLogout: () => {
    const token = getAdminToken();
    clearAdminToken();
    window.dispatchEvent(new Event(LOGGED_OUT));
    return fetch(`${API_BASE}/admin/logout`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  },
  // Whether the login is still valid. If the server can't answer, it
  // gets the benefit of the doubt, and the pages will find out for
  // themselves once it can.
  checkAdminSession: async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/session`, {
        headers: { Authorization: `Bearer ${getAdminToken()}` },
        signal: AbortSignal.timeout(8000),
      });
      if (res.status !== 401) return true;
      clearAdminToken();
      return false;
    } catch {
      return true;
    }
  },

  // `includePrivate: true` is how the Admin page sees private
  // listings too — the server only honors this when a valid admin
  // token is attached (see routes/properties.js), so it's now a
  // real permission check, not just a convention.
  listProperties: (query = {}, { includePrivate = false } = {}) => {
    const params = { ...query };
    if (includePrivate) params.admin = "1";
    const qs = new URLSearchParams(params).toString();
    return apiRequest("/properties" + (qs ? `?${qs}` : ""));
  },
  getProperty: (id, { includePrivate = false } = {}) =>
    apiRequest(`/properties/${id}${includePrivate ? "?admin=1" : ""}`),
  getUploadSignature: () => apiRequest("/uploads/signature", { method: "POST" }),
  deleteUnsavedPhoto: (url) => apiRequest("/uploads", { method: "DELETE", body: JSON.stringify({ url }) }),
  createProperty: (data) => apiRequest("/properties", { method: "POST", body: JSON.stringify(data) }),
  updateProperty: (id, data) => apiRequest(`/properties/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteProperty: (id) => apiRequest(`/properties/${id}`, { method: "DELETE" }),
  createInquiry: (data) => apiRequest("/inquiries", { method: "POST", body: JSON.stringify(data) }),
  listInquiries: () => apiRequest("/inquiries"),
  markInquiryRead: (id, isRead = true) => apiRequest(`/inquiries/${id}`, { method: "PATCH", body: JSON.stringify({ isRead }) }),
  setInquiryKeep: (id, keep) => apiRequest(`/inquiries/${id}/keep`, { method: "PATCH", body: JSON.stringify({ keep }) }),
  deleteExpiredInquiries: (ids) => apiRequest("/inquiries/expired", { method: "DELETE", body: JSON.stringify({ ids }) }),
  deleteInquiry: (id) => apiRequest(`/inquiries/${id}`, { method: "DELETE" }),
  deleteAllInquiries: (status) => apiRequest(`/inquiries?status=${status}`, { method: "DELETE" }),
};

export const STATUS_CLASS = {
  "For Sale": "status--for-sale",
  "For Rent": "status--for-sale",
  "For Lease": "status--for-sale",
  "Pending": "status--pending",
  "Sold": "status--sold",
  "Rented": "status--sold",
  "Leased": "status--sold",
};

// Prices are in Philippine pesos — Intl.NumberFormat handles the ₱
// symbol and comma grouping. Returns null (rather than "₱0") when
// there's no price at all, since price is optional now.
export function fmtPrice(n) {
  if (n === null || n === undefined || n === "") return null;
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(Number(n));
}

// Dates in the admin pages, always month/day/year, such as 11/04/2026,
// whatever language the browser is set to.
export function fmtDate(value) {
  return new Intl.DateTimeFormat("en-US", { month: "2-digit", day: "2-digit", year: "numeric" }).format(new Date(value));
}
export function fmtDateTime(value) {
  return new Intl.DateTimeFormat("en-US", { month: "2-digit", day: "2-digit", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

// Formats an area such as 1250 as "1,250 sqm". Null if there's no area.
export function fmtArea(n) {
  const value = Number(n);
  if (!value) return null;
  return `${value.toLocaleString("en-PH")} sqm`;
}

// Splits the newline-separated photo_urls field into a clean array.
export function parsePhotoUrls(raw) {
  if (!raw) return [];
  return raw.split("\n").map((s) => s.trim()).filter(Boolean);
}

// A Cloudinary photo at the size it's shown, in the lightest format the
// visitor's browser supports. Any other link is returned unchanged.
export function photoUrl(url, width) {
  return url.replace(/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//, (base) => `${base}f_auto,q_auto,c_limit,w_${width}/`);
}

// Splits a comma-separated "other features" string into an array of tags.
export function parseFeatures(raw) {
  if (!raw) return [];
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

// The display name for a property, in priority order: a real title,
// then the broker's own property code, then the address, then a
// last-resort fallback so a card never renders with no heading at all.
export function propertyLocation(p) {
  const address = p.address === propertyName(p) ? null : p.address;
  return [address, p.city].filter(Boolean).join(", ");
}

export function propertyName(p) {
  return p.title || (p.property_code ? `Property ${p.property_code}` : null) || p.address || "Untitled listing";
}
