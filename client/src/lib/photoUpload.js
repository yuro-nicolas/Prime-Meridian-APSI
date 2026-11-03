import { api } from "./api";

const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.85;

/**
 * Prepares a photo for upload: shrinks it to at most 2000px on its
 * longest side and saves it as a JPEG. Phone photos often run to many
 * megabytes. Redrawing it also drops hidden details such as the GPS
 * location a phone can store in a photo.
 */
export async function prepareImage(file) {
  if (!file.type.startsWith("image/")) {
    throw new Error("isn't an image");
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("couldn't be opened. Try saving it as a JPEG first");
  }

  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    // JPEGs can't be transparent, so see-through areas become white.
    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
    if (!blob) throw new Error("couldn't be processed");
    return blob;
  } finally {
    bitmap.close();
  }
}

/** Sends a prepared photo to Cloudinary. Resolves with its link. */
function sendToCloudinary(blob, { cloudName, apiKey, params, signature }, onProgress) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", blob, "photo.jpg");
    form.append("api_key", apiKey);
    form.append("signature", signature);
    for (const [key, value] of Object.entries(params)) form.append(key, value);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onerror = () => reject(new Error("couldn't be uploaded. Check your connection and try again"));
    xhr.onload = () => {
      let body = null;
      try { body = JSON.parse(xhr.responseText); } catch { /* handled below */ }
      if (xhr.status >= 200 && xhr.status < 300 && body?.secure_url) resolve(body.secure_url);
      else reject(new Error("couldn't be uploaded. Please try again"));
    };
    xhr.send(form);
  });
}

/** Prepares and uploads one photo. Resolves with its link. */
export async function uploadPhoto(file, onProgress = () => {}) {
  const blob = await prepareImage(file);
  let upload;
  try {
    upload = await api.getUploadSignature();
  } catch (err) {
    // The server's message, marked so it isn't shown as "<file> <message>".
    err.fromServer = true;
    throw err;
  }
  return sendToCloudinary(blob, upload, onProgress);
}
