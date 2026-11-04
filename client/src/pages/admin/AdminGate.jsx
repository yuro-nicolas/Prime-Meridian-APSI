import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import { getAdminToken, notifyLoginRestored, onSessionEnded } from "../../lib/api";
import { AdminLogin } from "./AdminLogin";
import "./AdminLogin.css";

/**
 * Shows the login page until someone logs in. If the login ends later,
 * the page stays mounted underneath a login box, so nothing typed into
 * a form is lost.
 */
export function AdminGate() {
  const [loggedIn, setLoggedIn] = useState(() => !!getAdminToken());
  const [sessionEnded, setSessionEnded] = useState(false);
  const focusedBefore = useRef(null);

  useEffect(() => onSessionEnded(() => {
    setSessionEnded((ended) => {
      if (!ended) focusedBefore.current = document.activeElement;
      return true;
    });
  }), []);

  // Runs after the page underneath stops being inert, because an inert
  // element can't take focus.
  useEffect(() => {
    if (sessionEnded || !focusedBefore.current) return;
    focusedBefore.current.focus?.();
    focusedBefore.current = null;
  }, [sessionEnded]);

  function handleLoggedInAgain() {
    setSessionEnded(false);
    notifyLoginRestored();
  }

  if (!loggedIn) {
    return <AdminLogin onSuccess={() => setLoggedIn(true)} />;
  }

  return (
    <>
      <div className="admin-gate__page" inert={sessionEnded}>
        <Outlet />
      </div>
      {sessionEnded && <AdminLogin sessionEnded onSuccess={handleLoggedInAgain} />}
    </>
  );
}
