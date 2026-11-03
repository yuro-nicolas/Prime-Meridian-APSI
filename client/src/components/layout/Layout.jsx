import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { RouteProgressBar } from "./RouteProgressBar";
import { FloatingConnect } from "../connect/FloatingConnect";

/** Page/layout level: the frame every public route renders inside. */
export function Layout() {
  return (
    <>
      <RouteProgressBar />
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      <FloatingConnect />
    </>
  );
}
