import { Link } from "react-router-dom";
import { COMPANY, hasValue } from "../../lib/siteContent";
import { EMAILS, PHONES } from "../../lib/contact";
import { Content } from "../ui/Content";
import "./Footer.css";

/** Organism. Shared footer, identical on every page. */
export function Footer() {
  const showContact = PHONES.length > 0 || EMAILS.length > 0 || hasValue(COMPANY.address);

  return (
    <footer className="site-footer" data-footer-boundary>
      <div className="shell site-footer__grid">
        <div>
          <div className="site-footer__name">{COMPANY.name}</div>
          <p className="site-footer__line">
            Transactions, documentation and dispute resolution, handled by one broker.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="site-footer__heading">Explore</h2>
          <ul className="site-footer__links">
            <li><Link to="/listings">Listings</Link></li>
            <li><Link to="/about-us">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
          </ul>
        </nav>

        {showContact && (
          <div>
            <h2 className="site-footer__heading">Get in touch</h2>
            <ul className="site-footer__links">
              {PHONES.map(({ number, href }) => <li key={number}>{href ? <a href={href}>{number}</a> : <Content value={number} />}</li>)}
              {EMAILS.map(({ address, href }) => <li key={address}>{href ? <a href={href}>{address}</a> : <Content value={address} />}</li>)}
              {hasValue(COMPANY.address) && <li><Content value={COMPANY.address} /></li>}
            </ul>
          </div>
        )}
      </div>

      <div className="shell site-footer__legal">
        <span>&copy; {new Date().getFullYear()} {COMPANY.name}.</span>
        {hasValue(COMPANY.license) && <span><Content value={COMPANY.license} /></span>}
      </div>
    </footer>
  );
}
