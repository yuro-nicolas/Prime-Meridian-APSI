import { useCallback, useEffect, useRef, useState } from "react";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const LOAD_TIMEOUT_MS = 10000;
const TOKEN_TIMEOUT_MS = 30000; // Long enough for someone to answer a challenge.
const SMALL_WIDGET_BELOW_PX = 300; // Turnstile's normal widget is 300px wide.

let scriptPromise = null;

// Loads Cloudflare's script once, however many forms are on the page. A
// failure is forgotten, so "Try again" really does try again.
function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      const timer = setTimeout(() => reject(new Error("timed out")), LOAD_TIMEOUT_MS);
      script.onload = () => { clearTimeout(timer); resolve(window.turnstile); };
      script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error("blocked")); };
      document.head.appendChild(script);
    }).catch((err) => {
      scriptPromise = null;
      throw err;
    });
  }
  return scriptPromise;
}

/**
 * Runs the Turnstile check for a form. `status` is "off" when no site
 * key is set, "working", or "failed" when it couldn't load or run.
 * Most visitors never see it; the widget only appears if Cloudflare
 * needs them to answer something.
 */
export function useTurnstile() {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);
  const tokenRef = useRef(null);
  const waitersRef = useRef([]);
  const [status, setStatus] = useState(SITE_KEY ? "working" : "off");
  const [attempt, setAttempt] = useState(0);

  const settle = useCallback((token) => {
    const waiters = waitersRef.current;
    waitersRef.current = [];
    waiters.forEach((waiter) => waiter(token));
  }, []);

  useEffect(() => {
    if (!SITE_KEY) return undefined;
    let cancelled = false;
    let api = null;

    const fail = () => {
      tokenRef.current = null;
      setStatus("failed");
      settle(null);
    };

    loadTurnstile().then((turnstile) => {
      if (cancelled) return;
      api = turnstile;
      const narrow = containerRef.current.offsetWidth < SMALL_WIDGET_BELOW_PX;
      widgetRef.current = turnstile.render(containerRef.current, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        size: narrow ? "compact" : "normal",
        callback: (token) => {
          tokenRef.current = token;
          settle(token);
        },
        "expired-callback": () => { tokenRef.current = null; },
        "error-callback": () => { fail(); return true; },
      });
    }).catch(() => { if (!cancelled) fail(); });

    return () => {
      cancelled = true;
      if (api && widgetRef.current !== null) api.remove(widgetRef.current);
      widgetRef.current = null;
      tokenRef.current = null;
    };
  }, [attempt, settle]);

  // Resolves with a token, or null if none is needed. Rejects if the
  // check failed, or the visitor didn't finish a challenge in time.
  const getToken = useCallback(() => {
    if (!SITE_KEY) return Promise.resolve(null);
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        setStatus("failed");
        settle(null);
      }, TOKEN_TIMEOUT_MS);
      waitersRef.current.push((token) => {
        clearTimeout(timer);
        if (token) resolve(token);
        else reject(new Error("Turnstile failed"));
      });
    });
  }, [settle]);

  // A token only works once, so each send needs a new one.
  const reset = useCallback(() => {
    tokenRef.current = null;
    if (window.turnstile && widgetRef.current !== null) window.turnstile.reset(widgetRef.current);
  }, []);

  const retry = useCallback(() => {
    setStatus("working");
    setAttempt((n) => n + 1);
  }, []);

  return { containerRef, status, getToken, reset, retry };
}
