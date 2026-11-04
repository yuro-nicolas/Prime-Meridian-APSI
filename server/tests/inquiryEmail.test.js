import { test } from "node:test";
import assert from "node:assert/strict";
import { buildInquiryEmail, escapeHtml, sendInquiryAlert } from "../lib/inquiryEmail.js";

const inquiry = {
  id: 7,
  name: "Ana Cruz",
  email: "ana@example.com",
  phone: "09123456789",
  interested_in: "Buying",
  message: "Hello\nthere",
  created_at: "2026-11-04T02:30:00.000Z",
};
const build = (changes = {}, options = {}) =>
  buildInquiryEmail({ inquiry: { ...inquiry, ...changes }, source: "contact", property: null, siteUrl: "https://site.example", ...options });

test("escapes every character that means something in HTML", () => {
  assert.equal(escapeHtml(`<a href="x" onclick='y'>&`), "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;");
});

test("visitor text can't add HTML to the email", () => {
  const attack = `<script>alert(1)</script><img src=x onerror="a()"><a href='https://evil.example'>click</a>`;
  const { html } = build({ name: attack, message: attack, phone: attack, interested_in: attack });
  for (const raw of ["<script", "<img", "<a href='", 'onerror="']) assert.ok(!html.includes(raw), raw);
  assert.ok(html.includes("&lt;script&gt;"));
});

test("listing names are escaped too", () => {
  const { html } = build({}, { source: "property", property: { id: 1, title: "<b>Bold</b> House" } });
  assert.ok(html.includes("&lt;b&gt;Bold&lt;/b&gt; House"));
  assert.ok(!html.includes("<b>Bold"));
});

test("line breaks can't add email headers through the subject", () => {
  const { subject } = build({ name: "Ana\r\nBcc: someone@example.com\n" });
  assert.ok(!/[\r\n]/.test(subject));
});

test("includes everything asked for", () => {
  const { html, text, subject } = build({}, { source: "property", property: { id: 3, title: "Test House" } });
  assert.equal(subject, "New inquiry from Ana Cruz");
  for (const part of ["Ana Cruz", "ana@example.com", "09123456789", "Buying", "Contact about this property", "Test House", "Philippine time"]) {
    assert.ok(text.includes(part), part);
    assert.ok(html.includes(part), part);
  }
  assert.ok(text.includes("Hello\nthere"));
  assert.ok(html.includes('href="https://site.example/admin/messages"'));
});

test("leaves out a phone number that wasn't given", () => {
  const { text, html } = build({ phone: null, interested_in: null });
  assert.ok(!text.includes("Phone"));
  assert.ok(!html.includes("Phone"));
  assert.ok(!text.includes("Interested in"));
});

test("an unknown form still gets a sensible label, and no site URL means no link", () => {
  const { text, html } = build({}, { source: "<script>", siteUrl: undefined });
  assert.ok(text.includes("Sent from: Website form"));
  assert.ok(!html.includes("href="));
});

test("sending never throws, and does nothing without settings", async () => {
  const saved = { ...process.env };
  const realFetch = globalThis.fetch;
  const realError = console.error;
  const logged = [];
  let calls = 0;
  try {
    console.error = (line) => logged.push(line);
    delete process.env.RESEND_API_KEY;
    delete process.env.INQUIRY_ALERT_EMAIL;
    globalThis.fetch = async () => { calls++; throw new Error("network down ana@example.com"); };
    await sendInquiryAlert({ inquiry, source: "contact", property: null });
    assert.equal(calls, 0);

    process.env.RESEND_API_KEY = "re_secret_test";
    process.env.INQUIRY_ALERT_EMAIL = "alerts@example.com";
    await sendInquiryAlert({ inquiry, source: "contact", property: null });
    assert.equal(calls, 1);

    globalThis.fetch = async () => new Response("{}", { status: 500 });
    await sendInquiryAlert({ inquiry, source: "contact", property: null });

    assert.equal(logged.length, 2);
    for (const line of logged) {
      assert.ok(line.includes("Inquiry 7"));
      assert.ok(!line.includes("ana@example.com"), "visitor details stay out of the log");
      assert.ok(!line.includes("re_secret_test"), "the key stays out of the log");
    }
  } finally {
    process.env = saved;
    globalThis.fetch = realFetch;
    console.error = realError;
  }
});
