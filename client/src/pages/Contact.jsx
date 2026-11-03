import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { PHONE, PHONE_HREF } from "../lib/contact";
import { InquiryForm } from "../components/connect/InquiryForm";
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

  return (
    <section className="section">
      <div className="shell contact-grid">
        <div>
          <h2>Contact Prime Meridian</h2>
          <p className="contact-lede">{lede}</p>

          <InquiryForm
            idPrefix="cf"
            className="contact-form"
            propertyId={property?.id ?? null}
            placeholder={placeholder}
          />
        </div>

        <div className="contact-photo">
          <div className="contact-photo__scrim" />
          <div className="contact-photo__content">
           <a href={PHONE_HREF} className="contact-photo__phone">{PHONE}</a>
            <p><strong>Response time.</strong> John Doe typically replies within one business day.</p>
            <p>
              <strong>Dispute matters.</strong> If you're contacting us about an active dispute,
              include any case or reference number you already have so it can be routed correctly.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
