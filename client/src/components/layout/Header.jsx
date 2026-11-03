import { NavLink } from "react-router-dom";
import { Button } from "../ui/Button";
import { HamburgerMenu } from "./HamburgerMenu";
import { useRouteTransition } from "../../hooks/useRouteTransition";
import "./Header.css";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/listings", label: "Listings" },
  { to: "/about-us", label: "About Us" },
];

/**
 * Organism. Site header + nav, shared by every page via Layout. On
 * small screens the links move into HamburgerMenu's overlay.
 *
 * The links are briefly (400ms) unclickable right after a navigation
 * — see useRouteTransition — so mashing multiple links in a row
 * can't queue up more route changes than the app has settled from.
 */
export function Header() {
  const isTransitioning = useRouteTransition();

  return (
    <header className="site-header">
      <nav className="nav" aria-label="Main">
        <NavLink to="/" className="logo" aria-label="Prime Meridian Realty, home">
          <span className="logo__mark" aria-hidden="true">PM</span>
          <span className="logo__name">Prime Meridian Realty</span>
        </NavLink>

        <div className={`nav__right ${isTransitioning ? "is-buffering" : ""}`}>
          <ul className="nav__links">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `nav__link ${isActive ? "is-active" : ""}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Button to="/contact" className="nav__cta">Contact us</Button>
        </div>

        <HamburgerMenu />
      </nav>
    </header>
  );
}
