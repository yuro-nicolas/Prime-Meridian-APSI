import { Link } from "react-router-dom";
import { EMAILS } from "../lib/contact";
import { hasValue, SHOW_PLACEHOLDERS } from "../lib/siteContent";
import { Content } from "../components/ui/Content";
import "./Privacy.css";

/* ---------------------------------------------------------
   Each [FILL IN: ...] below is hidden on the page, along with its
   sentence or section, until it's replaced. The contact email is the
   first one in siteContent.js.

   Each <Review> note is hidden on the page, but still needs doing.
   Search this file for "<Review" to find them.
---------------------------------------------------------- */
const POLICY = {
  updated: "[FILL IN: date]",
  retention: "1 year after our last contact, unless it's needed for an ongoing transaction",
  responseTime: "[FILL IN: number of days]",
};

function Review({ children }) {
  if (!SHOW_PLACEHOLDERS) return null;
  return <mark className="privacy__todo">[REVIEW: {children}]</mark>;
}

export function Privacy() {
  return (
    <section className="section">
      <div className="shell privacy">
        <h1 className="heading-xl">Privacy Policy</h1>
        {hasValue(POLICY.updated) && <p className="privacy__updated">Last updated: <Content value={POLICY.updated} /></p>}

        <p>
          This page explains what Prime Meridian Realty collects when you send us a message through
          this website, why we collect it, and how you can ask us to delete it.
        </p>

        <h3>What we collect</h3>
        <p>When you send us a message, we keep:</p>
        <ul>
          <li>your name and email address</li>
          <li>your phone number, if you choose to give it</li>
          <li>your message, and what you told us you're interested in</li>
          <li>which property you asked about, if any</li>
          <li>the date and time you sent it</li>
        </ul>
        <p>
          You don't need an account to browse this site or to contact us, and we don't use
          advertising trackers. We do keep privacy-friendly visitor statistics through Vercel Web
          Analytics, such as which pages get the most views. It doesn't use cookies, and we can't
          use it to identify you.{" "}
          <Review>check this against Vercel's current Web Analytics privacy terms</Review>
        </p>

        <h3>Why we collect it</h3>
        <p>
          We only use your name, email and phone number to reply to your inquiry. We don't use them
          for marketing, and we don't sell them.
        </p>

        <h3>Who can see it</h3>
        <p>
          We don't share your details with anyone. Your message can only be read through our
          password-protected admin page. The companies that run this website store and transmit it
          for us as part of that service: Vercel (website), Render (server) and Neon (database).
          Resend delivers a copy of each message to us by email, so it also passes through Resend
          and is kept in our email inbox.{" "}
          <Review>confirm this matches who actually sees messages and how you handle them</Review>
          <Review>make sure the retention period below also covers the copies in your email inbox</Review>
        </p>
        <p>
          Our messaging forms use Cloudflare Turnstile to keep out spam. When a form appears,
          Turnstile checks your browser and receives technical details such as your IP address, under
          Cloudflare's own privacy policy. It doesn't see what you type into the form.{" "}
          <Review>check Cloudflare's current Turnstile privacy terms, and whether RA 10173 needs more than this notice</Review>
        </p>
        <p>
          When you use the site, these services may also receive technical details such as your IP
          address. We briefly use IP addresses to limit repeated login attempts and messages. Listing
          photos are stored with Cloudinary, which receives these details when your browser loads
          them. If a listing shows a photo hosted on another website, or you follow a map or video
          link, that website receives this information too, under its own privacy policy.
        </p>

        {hasValue(POLICY.retention) && (
          <>
            <h3>How long we keep it</h3>
            <p>
              We keep your message for <Content value={POLICY.retention} />, then delete it.
            </p>
          </>
        )}

        <h3>Asking us to delete your data</h3>
        <p>
          To ask what we hold about you, or to have it corrected or deleted,{" "}
          {EMAILS[0]
            ? <>email us at <a href={EMAILS[0].href}>{EMAILS[0].address}</a> from the address you contacted us with, or send us a message through our <Link to="/contact">Contact page</Link>.</>
            : <>send us a message through our <Link to="/contact">Contact page</Link>.</>}
          {hasValue(POLICY.responseTime) && <> We'll respond within <Content value={POLICY.responseTime} />.</>}
        </p>
        {SHOW_PLACEHOLDERS && (
          <p>
            <Review>
              have this page checked against the Philippine Data Privacy Act of 2012 (RA 10173),
              including whether you need to name a data protection officer here
            </Review>
          </p>
        )}
      </div>
    </section>
  );
}
