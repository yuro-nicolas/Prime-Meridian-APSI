import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { Layout } from "./components/layout/Layout";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import { Home } from "./pages/Home";
import { Listings } from "./pages/Listings";
import { ListingDetail } from "./pages/ListingDetail";
import { ListingPopup } from "./pages/ListingPopup";
import { AboutUs } from "./pages/AboutUs";
import { Contact } from "./pages/Contact";
import { Privacy } from "./pages/Privacy";
import { NotFound } from "./pages/NotFound";
import { AdminGate } from "./pages/admin/AdminGate";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminListings } from "./pages/admin/AdminListings";
import { AdminListingEditor } from "./pages/admin/AdminListingEditor";
import { AdminMessages } from "./pages/admin/AdminMessages";

// The admin pages stay out of the visitor statistics.
function skipAdminPages(event) {
  return /^\/admin(\/|$)/.test(new URL(event.url).pathname) ? null : event;
}

export default function App() {
  const location = useLocation();
  // A card click keeps the page it came from here, so that page stays
  // on screen, filters and all, with the listing as a popup on top. A
  // shared /listings/:id link has no such page, so it gets the full one.
  const openedFrom = location.state?.backgroundLocation;
  // The page actually on screen: with a popup open, that's the page
  // underneath, so opening or closing a popup doesn't count as a change.
  const page = openedFrom || location;

  return (
    <>
    <ScrollToTop pathname={page.pathname} hash={page.hash} />
    <Analytics mode={import.meta.env.PROD ? "production" : "development"} beforeSend={skipAdminPages} />
    <Routes location={openedFrom || location}>
      {/* Public site — Header (with the hamburger + nav), Footer, and
          the floating "Let's Connect" button all live here. */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/about-us" element={<AboutUs />} />
        {}
        <Route path="/about" element={<Navigate to="/about-us" replace />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin — its own layout entirely, gated by a passcode.
          Deliberately has none of the public site's chrome: no
          hamburger overlay, no Footer, no floating connect button. */}
      <Route path="/admin" element={<AdminGate />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/listings" replace />} />
          <Route path="listings" element={<AdminListings />} />
          <Route path="listings/new" element={<AdminListingEditor mode="add" />} />
          <Route path="listings/:id/edit" element={<AdminListingEditor mode="edit" />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>
      </Route>
    </Routes>
    {openedFrom && (
      <Routes>
        <Route path="/listings/:id" element={<ListingPopup />} />
      </Routes>
    )}
    </>
  );
}
