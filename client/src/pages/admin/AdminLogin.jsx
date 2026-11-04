import { useState } from "react";
import { api } from "../../lib/api";
import "./AdminLogin.css";

export function AdminLogin({ onSuccess, sessionEnded = false }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.adminLogin(username, password);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={`admin-login ${sessionEnded ? "admin-login--again" : ""}`}
      {...(sessionEnded ? { role: "dialog", "aria-modal": true, "aria-labelledby": "admin-login-title" } : {})}
    >
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <h2 id="admin-login-title">{sessionEnded ? "Please log in again" : "Admin Login"}</h2>
        <p className="admin-login__hint">
          {sessionEnded
            ? "Your login has ended, which can happen when the site updates. Anything you've typed on this page is still here."
            : "Prime Meridian Realty — staff only."}
        </p>

        <div className="form-field">
          <label htmlFor="al-username">Username</label>
          <input
            id="al-username"
            autoFocus
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="al-password">Password</label>
          <input
            id="al-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <div className="empty empty--error">{error}</div>}

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
        {sessionEnded && <a className="admin-login__exit" href="/">Exit to site</a>}
      </form>
    </div>
  );
}
