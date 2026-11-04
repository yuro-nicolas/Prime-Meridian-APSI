import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { api, getAdminToken, notifyLoginRestored, onLoggedOut, onSessionEnded } from "../../lib/api";
import { AdminLogin } from "./AdminLogin";
import "./AdminLogin.css";

/**
 * Nothing in the admin area shows until the server confirms the login,
 * so an ended login goes straight to the login page. If a login ends
 * while someone is working, the login page covers the screen with the
 * work still mounted underneath, so nothing typed into a form is lost.
 */
export function AdminGate() {
  const [loggedIn, setLoggedIn] = useState(() => !!getAdminToken());
  const [checking, setChecking] = useState(() => !!getAdminToken());
  const [sessionEnded, setSessionEnded] = useState(false);
  const focusedBefore = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!checking) return undefined;
    let cancelled = false;
    api.checkAdminSession().then((valid) => {
      if (cancelled) return;
      if (!valid) setLoggedIn(false);
      setChecking(false);
    });
    return () => { cancelled = true; };
    // Only when the admin area first opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => onSessionEnded(() => {
    setSessionEnded((ended) => {
      if (!ended) focusedBefore.current = document.activeElement;
      return true;
    });
  }), []);

  useEffect(() => onLoggedOut(() => {
    setLoggedIn(false);
    setSessionEnded(false);
    navigate("/admin", { replace: true });
  }), [navigate]);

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

  if (checking) {
    return (
      <div className="admin-login">
        <p className="admin-login__checking" role="status">Checking your login…</p>
      </div>
    );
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
