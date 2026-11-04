import { useEffect, useRef, useState } from "react";
import { api, onLoginRestored, parsePhotoUrls, photoUrl } from "../../lib/api";
import { uploadPhoto } from "../../lib/photoUpload";
import "./PhotoUploader.css";

const MAX_PHOTOS = 20;

/**
 * Molecule. Adds, removes and reorders a listing's photos. `value` is
 * the same newline-separated text the photo_urls field has always
 * held, so uploaded photos and pasted links work the same way. The
 * first photo is the listing's main one. `onBusyChange` tells the form
 * when uploads are running, so it can hold off saving.
 *
 * Photos already saved to a listing are only deleted from storage when
 * the listing is saved (see routes/properties.js), so Cancel always
 * restores them. Photos uploaded here and never saved are deleted when
 * they're removed or when the form closes. The server leaves anything
 * a listing is using alone, so that's safe to do after a save too.
 */
export function PhotoUploader({ value, onChange, onBusyChange }) {
  const photos = parsePhotoUrls(value);
  const [uploads, setUploads] = useState([]); // { id, name, progress }
  const [errors, setErrors] = useState([]);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState(null);
  const inputRef = useRef(null);
  const nextId = useRef(0);
  const uploadedHere = useRef(new Set());

  // Uploads finish one at a time, after `value` may have changed, so
  // they read the current list from here.
  const latest = useRef(photos);
  latest.current = photos;

  function save(list) {
    latest.current = list;
    onChange(list.join("\n"));
  }

  // A "log in again" message is out of date once that's been done.
  useEffect(() => onLoginRestored(() => setErrors([])), []);

  const busy = uploads.length > 0;
  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  useEffect(() => {
    const uploaded = uploadedHere.current;
    return () => {
      for (const url of uploaded) api.deleteUnsavedPhoto(url).catch(() => {});
    };
  }, []);

  async function handleFiles(fileList) {
    const files = [...fileList];
    inputRef.current.value = "";
    setErrors([]);

    const room = MAX_PHOTOS - latest.current.length - uploads.length;
    const accepted = files.slice(0, Math.max(room, 0));
    const problems = [];
    if (accepted.length < files.length) {
      problems.push(`A listing can have up to ${MAX_PHOTOS} photos, so ${files.length - accepted.length} weren't added.`);
    }

    const queue = accepted.map((file) => ({ file, id: ++nextId.current }));
    setUploads((u) => [...u, ...queue.map(({ file, id }) => ({ id, name: file.name, progress: 0 }))]);

    for (const { file, id } of queue) {
      try {
        const url = await uploadPhoto(file, (progress) => {
          setUploads((u) => u.map((item) => (item.id === id ? { ...item, progress } : item)));
        });
        uploadedHere.current.add(url);
        save([...latest.current, url]);
      } catch (err) {
        problems.push(err.fromServer ? err.message : `${file.name} ${err.message}.`);
      }
      setUploads((u) => u.filter((item) => item.id !== id));
    }
    setErrors([...new Set(problems)]);
  }

  function remove(url) {
    save(latest.current.filter((photo) => photo !== url));
    if (uploadedHere.current.delete(url)) {
      api.deleteUnsavedPhoto(url).catch(() => {});
    }
  }

  function move(index, by) {
    const list = [...latest.current];
    const [photo] = list.splice(index, 1);
    list.splice(index + by, 0, photo);
    save(list);
  }

  function addLink() {
    const url = link.trim();
    setLinkError(null);
    if (!/^https?:\/\/\S+$/i.test(url)) {
      setLinkError("Enter a full link starting with https://");
      return;
    }
    if (latest.current.includes(url)) {
      setLinkError("That photo is already on this listing.");
      return;
    }
    if (latest.current.length + uploads.length >= MAX_PHOTOS) {
      setLinkError(`A listing can have up to ${MAX_PHOTOS} photos.`);
      return;
    }
    save([...latest.current, url]);
    setLink("");
  }

  return (
    <div className="photo-uploader">
      <div className="photo-uploader__label" id="pf-photos-label">Photos</div>

      {photos.length > 0 && (
        <ul className="photo-uploader__grid" aria-labelledby="pf-photos-label">
          {photos.map((url, i) => (
            <li className="photo-item" key={url}>
              <div className="photo-item__figure">
                <img src={photoUrl(url, 400)} alt={`Photo ${i + 1}`} loading="lazy" decoding="async" />
                {i === 0 && <span className="photo-item__main">Main photo</span>}
              </div>
              <div className="photo-item__actions">
                <button
                  type="button"
                  className="photo-item__btn"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={`Move photo ${i + 1} earlier`}
                >
                  &#8592;
                </button>
                <button
                  type="button"
                  className="photo-item__btn"
                  disabled={i === photos.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={`Move photo ${i + 1} later`}
                >
                  &#8594;
                </button>
                <button
                  type="button"
                  className="photo-item__btn photo-item__btn--remove"
                  onClick={() => remove(url)}
                  aria-label={`Remove photo ${i + 1}`}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {uploads.length > 0 && (
        <ul className="photo-uploader__progress" aria-label="Photos uploading">
          {uploads.map((item) => (
            <li key={item.id}>
              <span className="photo-uploader__file">{item.name}</span>
              <progress max="1" value={item.progress} aria-label={`Uploading ${item.name}`} />
            </li>
          ))}
        </ul>
      )}

      {errors.length > 0 && (
        <ul className="photo-uploader__errors" role="alert">
          {errors.map((message) => <li key={message}>{message}</li>)}
        </ul>
      )}

      <input
        ref={inputRef}
        className="photo-uploader__input"
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        data-testid="photo-input"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button type="button" className="btn btn--ghost" onClick={() => inputRef.current.click()}>
        Add photos
      </button>
      <span className="form-field__note">
        Choose photos from this device, or take one on a phone. The first photo is the main one on
        the listing. With no photos, the listing shows a house illustration instead.
      </span>

      <details className="photo-uploader__link">
        <summary>Or paste a photo link</summary>
        <div className="photo-uploader__link-row">
          <input
            type="url"
            aria-label="Photo link"
            placeholder="https://..."
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLink();
              }
            }}
          />
          <button type="button" className="btn btn--ghost btn--sm" onClick={addLink}>Add link</button>
        </div>
        {linkError && <p className="photo-uploader__link-error" role="alert">{linkError}</p>}
      </details>
    </div>
  );
}
