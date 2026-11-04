import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { EMAILS, PHONES } from "../lib/contact";
import { COMPANY, hasValue } from "../lib/siteContent";
import { InquiryForm } from "../components/connect/InquiryForm";
import { Content } from "../components/ui/Content";
import { SectionLabel } from "../components/ui/SectionLabel";
import "./Contact.css";

export function Contact() {
  const [searchParams] = useSearchParams();
  const propertyId = searchParams.get("property");

  const [property, setProperty] = useState(null);

  // Look up the property being asked about, purely to personalize the
  // copy — a failed lookup shouldn't block sending a general message.
  useEffect(() => {
    if (!propertyId) {
      setProperty(null);
      return;
    }
    let cancelled = false;
    api.getProperty(propertyId).then(
      (p) => { if (!cancelled) setProperty(p); },
      () => { if (!cancelled) setProperty(null); }
    );
    return () => { cancelled = true; };
  }, [propertyId]);

  const lede = property
    ? `Send a note about ${property.address}, ${property.city}, or ask anything else.`
    : "Send a note about a listing, a dispute, or a general question.";
  const placeholder = property
    ? `I'd like to know more about ${property.address}...`
    : "How can we help?";

  const details = [
    {
      label: PHONES.length > 1 ? "Phone numbers" : "Phone",
      value: PHONES.length > 0,
      content: PHONES.map(({ number, href }) => <span className="contact-details__line" key={number}>{href ? <a href={href}>{number}</a> : <Content value={number} />}</span>),
    },
    {
      label: EMAILS.length > 1 ? "Email addresses" : "Email",
      value: EMAILS.length > 0,
      content: EMAILS.map(({ address, href }) => <span className="contact-details__line" key={address}>{href ? <a href={href}>{address}</a> : <Content value={address} />}</span>),
    },
    { label: "Office", value: COMPANY.address, content: <Content value={COMPANY.address} /> },
    { label: "Response time", value: COMPANY.responseTime, content: <Content value={COMPANY.responseTime} /> },
  ].filter((d) => hasValue(d.value));

  return (
    <section className="section">
      <div className="shell">
        <SectionLabel>Contact</SectionLabel>
        <h1 className="heading-xl">Contact Prime Meridian</h1>
        <p className="lede contact-lede">{lede}</p>

        <div className="contact-grid">
          <div className="contact-panel">
            <InquiryForm
              idPrefix="cf"
              className="contact-form"
              propertyId={property?.id ?? null}
              placeholder={placeholder}
            />
          </div>

          <aside className="contact-details">
            {details.length > 0 && (
              <>
                <h2 className="contact-details__title">Get in touch directly</h2>
                <dl className="contact-details__list">
                  {details.map((d) => (
                    <div key={d.label}>
                      <dt>{d.label}</dt>
                      <dd>{d.content}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            <p className="contact-details__note">
              <strong>Dispute matters.</strong> If you're contacting us about an active dispute,
              include any case or reference number you already have so it can be routed correctly.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
