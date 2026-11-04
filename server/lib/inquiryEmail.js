/* ---------------------------------------------------------
   Emails a new inquiry to the business through Resend. This runs only
   on the server, so the API key never reaches the browser.

   Settings:
     RESEND_API_KEY       turns alerts on
     INQUIRY_ALERT_EMAIL  where alerts go
     RESEND_FROM          optional sender; change it once there's a
                          verified domain

   Resend's default sender can only deliver to the address on the
   Resend account, so INQUIRY_ALERT_EMAIL must be that address until a
   domain is verified.
---------------------------------------------------------- */
const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Prime Meridian Realty <onboarding@resend.dev>";
const TIMEOUT_MS = 10000;

const FORM_LABELS = {
  contact: "Contact page",
  connect: "Let's Connect popup",
  property: "Contact about this property",
};

// Everything a visitor typed goes through this before it's put in the
// email's HTML, so it always shows as plain text.
export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatTime(date) {
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(new Date(date));
}

function describeListing(property) {
  if (!property) return null;
  return property.title || property.property_code || property.address || `Listing #${property.id}`;
}

export function buildInquiryEmail({ inquiry, source, property, siteUrl }) {
  const adminUrl = siteUrl ? `${siteUrl.replace(/\/+$/, "")}/admin/messages` : null;
  const rows = [
    ["Name", inquiry.name],
    ["Email", inquiry.email],
    ["Phone", inquiry.phone],
    ["Interested in", inquiry.interested_in],
    ["Sent from", FORM_LABELS[source] || "Website form"],
    ["Listing", describeListing(property)],
    ["Time", `${formatTime(inquiry.created_at)} (Philippine time)`],
  ].filter(([, value]) => value);

  // Line breaks in a subject could otherwise add email headers.
  const name = String(inquiry.name).replace(/[\r\n\t]+/g, " ").slice(0, 100);

  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#17251D">
<h2 style="margin:0 0 12px;font-size:20px">New inquiry from the website</h2>
<table style="border-collapse:collapse">
${rows.map(([label, value]) => `<tr><td style="padding:3px 16px 3px 0;color:#48584E;vertical-align:top">${escapeHtml(label)}</td><td style="padding:3px 0">${escapeHtml(value)}</td></tr>`).join("\n")}
</table>
<p style="margin:16px 0 4px;color:#48584E">Message</p>
<div style="white-space:pre-wrap;overflow-wrap:anywhere;padding:12px;background:#E9EFE6;border-radius:6px">${escapeHtml(inquiry.message)}</div>
${adminUrl ? `<p style="margin-top:16px"><a href="${escapeHtml(adminUrl)}">Open messages in the admin page</a></p>` : ""}
</div>`;

  const text = [
    "New inquiry from the website",
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "Message:",
    inquiry.message,
    ...(adminUrl ? ["", `Admin page: ${adminUrl}`] : []),
  ].join("\n");

  return { subject: `New inquiry from ${name}`, html, text };
}

/**
 * Sends the alert. Never throws: by this point the inquiry is saved and
 * the visitor has been told it worked, so a failure is only logged. The
 * log leaves out what the visitor wrote, and the API key.
 */
export async function sendInquiryAlert({ inquiry, source, property }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_ALERT_EMAIL;
  if (!apiKey || !to) return;

  try {
    const email = buildInquiryEmail({ inquiry, source, property, siteUrl: process.env.CORS_ORIGIN });
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || DEFAULT_FROM,
        to: [to],
        reply_to: inquiry.email,
        ...email,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) console.error(`Inquiry ${inquiry.id}: email alert refused by Resend (${res.status})`);
  } catch (err) {
    console.error(`Inquiry ${inquiry.id}: email alert failed (${err.name})`);
  }
}
