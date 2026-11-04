import { Link } from "react-router-dom";
import { COMPANY, hasValue } from "../../lib/siteContent";
import { PHONE, PHONE_HREF } from "../../lib/contact";
import { Content } from "../ui/Content";
import "./Footer.css";

/** Organism. Shared footer, identical on every page. */
export function Footer() {
  const showContact = [PHONE, COMPANY.email, COMPANY.address].some(hasValue);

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
              {hasValue(PHONE) && <li>{PHONE_HREF ? <a href={PHONE_HREF}>{PHONE}</a> : <Content value={PHONE} />}</li>}
              {hasValue(COMPANY.email) && <li><Content value={COMPANY.email} /></li>}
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
