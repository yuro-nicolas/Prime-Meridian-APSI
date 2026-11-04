import { useState } from "react";
import { api } from "../../lib/api";
import "./AdminLogin.css";

export function AdminLogin({ onSuccess, sessionEnded = false }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      setError(err.status ? err.message : "We couldn't reach the server. Please check your connection and try again.");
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
        <div className="admin-login__brand">
          <span className="admin-login__mark" aria-hidden="true">PM</span>
          <span>Prime Meridian Realty</span>
        </div>

        <h1 id="admin-login-title" className="admin-login__title">
          {sessionEnded ? "Please log in again" : "Admin sign in"}
        </h1>
        <p className="admin-login__hint">
          {sessionEnded
            ? "Your login has ended, which can happen when the site updates. Anything you've typed on this page is still here."
            : "Manage listings and read messages from the website."}
        </p>

        <div className="form-field">
          <label htmlFor="al-username">Username</label>
          <input
            id="al-username"
            autoFocus
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="al-password">Password</label>
          <div className="admin-login__password">
            <input
              id="al-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="admin-login__show"
              aria-pressed={showPassword}
              aria-label="Show password"
              onClick={() => setShowPassword((shown) => !shown)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {error && <div className="empty empty--error" role="alert">{error}</div>}

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>

        <a className="admin-login__exit" href="/">&larr; Back to website</a>
        {!sessionEnded && (
          <p className="admin-login__note">
            Authorized staff only. Logins end after 12 hours, or when the site updates.
          </p>
        )}
      </form>
    </div>
  );
}
