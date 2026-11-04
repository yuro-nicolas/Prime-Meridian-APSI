import { isPhotoInUse } from "../db/properties.js";
import { destroyPhoto, publicIdFromUrl } from "./cloudinary.js";

// Deletes a photo from Cloudinary if this site uploaded it and no
// listing still uses it. Returns true if it was deleted.
export async function deleteIfUnused(url) {
  const publicId = publicIdFromUrl(url);
  if (!publicId) return false;
  if (await isPhotoInUse(url)) return false;
  await destroyPhoto(publicId);
  return true;
}

// Runs after a listing has been saved or deleted. A failure here only
// leaves an unused photo in storage, so it's logged rather than turned
// into an error for a save that already worked.
export async function cleanUpPhotos(urls) {
  for (const url of urls) {
    try {
      await deleteIfUnused(url);
    } catch (err) {
      console.error(`Couldn't clean up photo ${publicIdFromUrl(url)}: ${err.message}`);
    }
  }
}
