import crypto from "crypto";

/* ---------------------------------------------------------
   Listing photos live on Cloudinary, not on this server or in the
   database. The database only keeps each photo's link, in the same
   photo_urls field that pasted links use.

   The browser uploads straight to Cloudinary, using a short-lived
   signature from this server (see routes/uploads.js), so the API
   secret never leaves the server.
---------------------------------------------------------- */
const API_BASE = "https://api.cloudinary.com/v1_1";
const FOLDER = "prime-meridian/listings";
const ALLOWED_FORMATS = "jpg,png,webp";

// Read on each call, because server.js loads .env after its imports.
function getConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

export function isConfigured() {
  return getConfig() !== null;
}

// Cloudinary's signature: the parameters sorted by name, joined as
// a=1&b=2, with the secret on the end, then SHA-1.
export function signParams(params, secret) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return crypto.createHash("sha1").update(toSign + secret).digest("hex");
}

// Everything the browser needs for one upload. Each photo gets its own
// random id, so a signature can never replace a different photo.
export function createUploadParams() {
  const config = getConfig();
  if (!config) return null;
  const params = {
    allowed_formats: ALLOWED_FORMATS,
    public_id: `${FOLDER}/${crypto.randomUUID()}`,
    timestamp: Math.floor(Date.now() / 1000),
  };
  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    params,
    signature: signParams(params, config.apiSecret),
  };
}

// The Cloudinary id of a photo this site uploaded, or null for anything
// else (another website's link, another Cloudinary account, another
// folder). Only photos with an id here can ever be deleted.
export function publicIdFromUrl(url, cloudName = process.env.CLOUDINARY_CLOUD_NAME) {
  if (typeof url !== "string" || !cloudName) return null;
  const prefix = `https://res.cloudinary.com/${cloudName}/image/upload/`;
  if (!url.startsWith(prefix)) return null;
  const match = url.slice(prefix.length).match(/^(?:[^?#]*\/)?(prime-meridian\/listings\/[a-zA-Z0-9-]+)\.[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
}

// Splits the newline-separated photo_urls field.
export function parsePhotoUrls(raw) {
  if (typeof raw !== "string") return [];
  return raw.split("\n").map((s) => s.trim()).filter(Boolean);
}

// Links in the old list that aren't in the new one.
export function removedUrls(oldRaw, newRaw) {
  const kept = new Set(parsePhotoUrls(newRaw));
  return parsePhotoUrls(oldRaw).filter((url) => !kept.has(url));
}

// Throws if Cloudinary can't be reached or refuses. A photo that's
// already gone counts as success.
export async function destroyPhoto(publicId) {
  const config = getConfig();
  if (!config) throw new Error("Cloudinary is not configured");
  const params = { public_id: publicId, timestamp: Math.floor(Date.now() / 1000) };
  const body = new URLSearchParams({
    ...params,
    api_key: config.apiKey,
    signature: signParams(params, config.apiSecret),
  });
  const res = await fetch(`${API_BASE}/${config.cloudName}/image/destroy`, { method: "POST", body });
  if (!res.ok) throw new Error(`Cloudinary refused the delete (${res.status})`);
  const { result } = await res.json();
  if (result !== "ok" && result !== "not found") throw new Error(`Cloudinary delete result: ${result}`);
}
