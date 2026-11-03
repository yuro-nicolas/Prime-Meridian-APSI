import { test } from "node:test";
import assert from "node:assert/strict";
import { createUploadParams, parsePhotoUrls, publicIdFromUrl, removedUrls, signParams } from "../lib/cloudinary.js";

const OWN = "https://res.cloudinary.com/demo/image/upload/v1700000000/prime-meridian/listings/0f8fad5b-d9cb-469f-a165-70867728950e.jpg";
const OWN_ID = "prime-meridian/listings/0f8fad5b-d9cb-469f-a165-70867728950e";

test("signature matches Cloudinary's documented example", () => {
  const signature = signParams(
    { eager: "w_400,h_300,c_pad|w_260,h_200,c_crop", public_id: "sample_image", timestamp: 1315060510 },
    "abcd",
  );
  assert.equal(signature, "bfd09f95f331f558cbd1320e67aa8d488770583e");
});

test("signature doesn't depend on parameter order", () => {
  assert.equal(signParams({ b: 2, a: 1 }, "s"), signParams({ a: 1, b: 2 }, "s"));
});

test("recognizes this site's own photos", () => {
  assert.equal(publicIdFromUrl(OWN, "demo"), OWN_ID);
  assert.equal(publicIdFromUrl(OWN.replace("v1700000000/", ""), "demo"), OWN_ID);
  assert.equal(publicIdFromUrl(OWN.replace("v1700000000/", "w_800,c_limit/v1700000000/"), "demo"), OWN_ID);
});

test("never treats anything else as deletable", () => {
  for (const url of [
    "https://example.com/photo.jpg",
    "https://example.com/prime-meridian/listings/abc.jpg",
    OWN.replace("/demo/", "/someone-else/"),
    "https://res.cloudinary.com/demo/image/upload/v1/other-folder/abc.jpg",
    "https://res.cloudinary.com/demo/image/upload/v1/prime-meridian/listings/nested/abc.jpg",
    "https://res.cloudinary.com/demo/image/upload/v1/prime-meridian/listings/abc.jpg?x=1",
    "http://res.cloudinary.com/demo/image/upload/v1/prime-meridian/listings/abc.jpg",
    "",
    null,
    undefined,
    42,
  ]) {
    assert.equal(publicIdFromUrl(url, "demo"), null, String(url));
  }
  assert.equal(publicIdFromUrl(OWN, ""), null);
});

test("parses the photo list", () => {
  assert.deepEqual(parsePhotoUrls(" a \n\n b\n"), ["a", "b"]);
  assert.deepEqual(parsePhotoUrls(null), []);
  assert.deepEqual(parsePhotoUrls(undefined), []);
});

test("finds only the photos that were removed", () => {
  assert.deepEqual(removedUrls("a\nb\nc", "c\na"), ["b"]);
  assert.deepEqual(removedUrls("a\nb", "b\na"), []);
  assert.deepEqual(removedUrls(null, "a"), []);
  assert.deepEqual(removedUrls("a", ""), ["a"]);
});

test("each upload gets its own id, and none without settings", () => {
  const saved = { ...process.env };
  try {
    delete process.env.CLOUDINARY_API_SECRET;
    assert.equal(createUploadParams(), null);

    process.env.CLOUDINARY_CLOUD_NAME = "demo";
    process.env.CLOUDINARY_API_KEY = "key";
    process.env.CLOUDINARY_API_SECRET = "secret";
    const first = createUploadParams();
    const second = createUploadParams();
    assert.notEqual(first.params.public_id, second.params.public_id);
    assert.ok(first.params.public_id.startsWith("prime-meridian/listings/"));
    assert.equal(first.signature, signParams(first.params, "secret"));
    assert.ok(!JSON.stringify(first).includes("secret"), "the secret must never reach the browser");
  } finally {
    process.env = saved;
  }
});
