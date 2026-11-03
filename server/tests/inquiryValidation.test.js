import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizePhone, validateInquiry } from "../lib/inquiryValidation.js";

const valid = { name: "Ana Cruz", email: "ana@example.com", message: "Hello" };
const errorsFor = (changes) => validateInquiry({ ...valid, ...changes }).errors;

test("the client and server rules are identical", () => {
  const read = (path) =>
    readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(
    read("../lib/inquiryValidation.js"),
    read("../../client/src/lib/inquiryValidation.js")
  );
});

test("accepts a valid inquiry with no phone", () => {
  assert.deepEqual(errorsFor({}), {});
});

test("requires name, email and message", () => {
  const { errors } = validateInquiry({ name: "   ", email: "", message: "\n" });
  assert.deepEqual(Object.keys(errors).sort(), ["email", "message", "name"]);
});

test("rejects malformed emails", () => {
  for (const email of [
    "abc", "abc@", "abc@site", "@site.com", "a b@site.com", "abc@site.",
    "abc@.com", "abc@site..com", "a..b@site.com", ".a@site.com", "a@b@site.com",
    "abc@site.c", "abc@-site.com", "abc@site-.com",
  ]) {
    assert.ok(errorsFor({ email }).email, `${email} should be rejected`);
  }
  assert.ok(errorsFor({ email: `${"a".repeat(250)}@site.com` }).email);
});

test("accepts well-formed emails", () => {
  for (const email of [
    "name@example.com", "first.last+tag@mail.example.com.ph", " a_b@sub-domain.co ",
    "juan@xn--bcher-kva.ph", "maria@café.ph",
  ]) {
    assert.equal(errorsFor({ email }).email, undefined, `${email} should be accepted`);
  }
});

test("normalizes Philippine mobile numbers to one format", () => {
  for (const phone of [
    "09123456789", "+639123456789", "0912 345 6789", "0912-345-6789", "+63 912 345 6789",
    "+63-912-345-6789", " 0912 345-6789 ",
  ]) {
    assert.equal(normalizePhone(phone), "+639123456789", phone);
    assert.equal(errorsFor({ phone }).phone, undefined, phone);
  }
});

test("treats an empty phone as not provided", () => {
  for (const phone of [undefined, null, "", "   "]) {
    const { errors, values } = validateInquiry({ ...valid, phone });
    assert.equal(errors.phone, undefined);
    assert.equal(values.phone, null);
  }
});

test("rejects invalid phone numbers", () => {
  for (const phone of [
    "0812345678", "0912345678", "091234567890", "+63812345678", "639123456789",
    "abc", "0912.345.6789", "(0912) 345 6789", "0912 345 6789 0000 00000",
  ]) {
    assert.ok(errorsFor({ phone }).phone, `${phone} should be rejected`);
  }
});

test("enforces the message limit after trimming", () => {
  assert.equal(errorsFor({ message: "x".repeat(5000) }).message, undefined);
  assert.equal(errorsFor({ message: `  ${"x".repeat(5000)}  ` }).message, undefined);
  assert.equal(
    errorsFor({ message: "x".repeat(5001) }).message,
    "Your message must be 5,000 characters or fewer."
  );
});

test("enforces the name and interest limits", () => {
  assert.ok(errorsFor({ name: "x".repeat(201) }).name);
  assert.ok(errorsFor({ interestedIn: "x".repeat(201) }).interestedIn);
});

test("rejects values that are not text", () => {
  for (const bad of [123, true, {}, ["a@b.com"]]) {
    const { errors } = validateInquiry({ name: bad, email: bad, phone: bad, message: bad });
    assert.deepEqual(Object.keys(errors).sort(), ["email", "message", "name", "phone"]);
    assert.ok(errorsFor({ phone: bad }).phone);
    assert.ok(errorsFor({ interestedIn: bad }).interestedIn);
  }
  assert.deepEqual(Object.keys(validateInquiry(null).errors).sort(), ["email", "message", "name"]);
});

test("returns trimmed values to store", () => {
  const { values } = validateInquiry({
    name: " Ana ", email: " ana@example.com ", phone: "0912 345 6789",
    interestedIn: " Buying ", message: " Hi ",
  });
  assert.deepEqual(values, {
    name: "Ana", email: "ana@example.com", phone: "+639123456789",
    interestedIn: "Buying", message: "Hi",
  });
});
