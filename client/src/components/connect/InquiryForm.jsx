import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { useTurnstile } from "../../hooks/useTurnstile";
import { PHONES } from "../../lib/contact";
import { MAX_LENGTHS, validateInquiry } from "../../lib/inquiryValidation";
import "./InquiryForm.css";

const FIELD_ORDER = ["name", "email", "phone", "message"];
const EMPTY_VALUES = { name: "", email: "", phone: "", message: "" };
const COUNTER_STARTS_AT = 4500;

function failureMessage(err) {
  if (err.code === "turnstile") return err.message;
  if (err.status === 429) return "You've sent too many messages. Please try again later.";
  if (!err.status) return "We couldn't reach our server. Please check your connection and try again.";
  if (!PHONES[0]?.href) return "Something went wrong on our end. Please try again.";
  return `Something went wrong on our end. Please try again, or call us at ${PHONES[0].number}.`;
}

// Grows the box to fit its text, up to the CSS max-height, then scrolls.
function fitToContent(textarea) {
  textarea.style.height = "auto";
  const borders = textarea.offsetHeight - textarea.clientHeight;
  const fullHeight = textarea.scrollHeight + borders;
  const maxHeight = parseFloat(getComputedStyle(textarea).maxHeight);
  textarea.style.height = `${Math.min(fullHeight, maxHeight)}px`;
  textarea.style.overflowY = fullHeight > maxHeight ? "auto" : "hidden";
}

function FieldLabel({ htmlFor, children, required }) {
  return (
    <label htmlFor={htmlFor}>
      {children}
      {required ? (
        <span className="inquiry-form__required" aria-hidden="true"> *</span>
      ) : (
        <span className="inquiry-form__optional"> (optional)</span>
      )}
    </label>
  );
}

function FieldError({ id, children }) {
  if (!children) return null;
  return <p id={id} className="inquiry-form__error" role="alert">{children}</p>;
}

/**
 * Molecule. The site's one messaging form, used by the Contact page,
 * the "Let's Connect" popup and "Contact about this property", so they
 * all behave the same. Everything sends to POST /inquiries. The rules
 * live in lib/inquiryValidation.js, which the server also has a copy of.
 */
export function InquiryForm({
  idPrefix,
  className = "",
  propertyId = null,
  interests = null,
  placeholder = "How can we help?",
  autoFocus = false,
  source = "contact",
}) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [interestedIn, setInterestedIn] = useState(interests?.[0] ?? null);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState(null);
  const [sentTo, setSentTo] = useState(null);
  const turnstile = useTurnstile();
  const sendingRef = useRef(false);
  const formRef = useRef(null);
  const messageRef = useRef(null);
  const confirmationRef = useRef(null);

  const { errors, values: cleaned } = validateInquiry(values);
  const errorFor = (field) => serverErrors[field] || (touched[field] ? errors[field] : null);
  const fieldId = (field) => `${idPrefix}-${field}`;
  const errorId = (field) => `${fieldId(field)}-error`;

  useEffect(() => {
    if (autoFocus) formRef.current?.elements[fieldId("name")]?.focus();
    // Only when the form first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    fitToContent(messageRef.current);
  }, [values.message]);

  useEffect(() => {
    const refit = () => fitToContent(messageRef.current);
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, []);

  useEffect(() => {
    if (sentTo !== null) confirmationRef.current?.scrollIntoView({ block: "nearest" });
  }, [sentTo]);

  function focusField(field) {
    formRef.current?.elements[fieldId(field)]?.focus();
  }

  function fieldProps(field) {
    const error = errorFor(field);
    return {
      id: fieldId(field),
      name: fieldId(field),
      value: values[field],
      readOnly: sending,
      "aria-invalid": error ? "true" : undefined,
      "aria-describedby": error ? errorId(field) : undefined,
      onChange: (e) => {
        setValues((current) => ({ ...current, [field]: e.target.value }));
        setServerErrors((current) => ({ ...current, [field]: undefined }));
        setFailure(null);
        setSentTo(null);
      },
      onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (sendingRef.current) return;

    setFailure(null);
    setSentTo(null);
    setServerErrors({});
    setTouched({ name: true, email: true, phone: true, message: true });
    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    sendingRef.current = true;
    setSending(true);
    try {
      let turnstileToken;
      try {
        turnstileToken = await turnstile.getToken();
      } catch {
        return; // The form is already showing the spam check message.
      }
      await api.createInquiry({ propertyId, ...cleaned, interestedIn, source, turnstileToken });
      setValues(EMPTY_VALUES);
      setInterestedIn(interests?.[0] ?? null);
      setTouched({});
      setSentTo(cleaned.name);
    } catch (err) {
      const firstServerError = FIELD_ORDER.find((field) => err.fields?.[field]);
      if (firstServerError) {
        setServerErrors(err.fields);
        focusField(firstServerError);
      } else {
        setFailure(failureMessage(err));
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
      if (turnstile.status !== "failed") turnstile.reset();
    }
  }

  const messageLength = values.message.trim().length;
  const showCounter = messageLength >= COUNTER_STARTS_AT;
  const overLimit = messageLength > MAX_LENGTHS.message;
  const messageProps = fieldProps("message");
  const counterId = `${fieldId("message")}-counter`;

  return (
    <form ref={formRef} onSubmit={handleSubmit} className={`inquiry-form ${className}`} noValidate>
      <p className="inquiry-form__hint">
        Fields marked <span className="inquiry-form__required" aria-hidden="true">*</span>
        <span className="inquiry-form__sr-only">with an asterisk</span> are required.
      </p>

      <div className="form-field">
        <FieldLabel htmlFor={fieldId("name")} required>Name</FieldLabel>
        <input {...fieldProps("name")} type="text" autoComplete="name" aria-required="true"
          placeholder="Your full name" />
        <FieldError id={errorId("name")}>{errorFor("name")}</FieldError>
      </div>

      <div className="form-field">
        <FieldLabel htmlFor={fieldId("email")} required>Email</FieldLabel>
        <input {...fieldProps("email")} type="email" autoComplete="email" aria-required="true"
          spellCheck="false" placeholder="you@example.com" />
        <FieldError id={errorId("email")}>{errorFor("email")}</FieldError>
      </div>

      <div className="form-field">
        <FieldLabel htmlFor={fieldId("phone")}>Phone</FieldLabel>
        <input {...fieldProps("phone")} type="tel" inputMode="tel" autoComplete="tel"
          placeholder="09123456789" />
        <FieldError id={errorId("phone")}>{errorFor("phone")}</FieldError>
      </div>

      {interests && (
        <div className="form-field">
          <label htmlFor={fieldId("interest")}>Interested in...</label>
          <select id={fieldId("interest")} value={interestedIn} disabled={sending}
            onChange={(e) => setInterestedIn(e.target.value)}>
            {interests.map((interest) => <option key={interest} value={interest}>{interest}</option>)}
          </select>
        </div>
      )}

      <div className="form-field">
        <FieldLabel htmlFor={fieldId("message")} required>Message</FieldLabel>
        <textarea {...messageProps} ref={messageRef} rows={6} className="inquiry-form__message"
          aria-required="true" placeholder={placeholder}
          aria-describedby={[messageProps["aria-describedby"], showCounter && counterId].filter(Boolean).join(" ") || undefined} />
        <div className="inquiry-form__message-foot">
          <FieldError id={errorId("message")}>{errorFor("message")}</FieldError>
          {showCounter && (
            <span id={counterId} className={`inquiry-form__counter ${overLimit ? "is-over" : ""}`}>
              {messageLength.toLocaleString("en-US")} / {MAX_LENGTHS.message.toLocaleString("en-US")}
              <span className="inquiry-form__sr-only"> characters</span>
            </span>
          )}
        </div>
        {/* Announces only when crossing a threshold, not on every keystroke. */}
        <span className="inquiry-form__sr-only" role="status">
          {overLimit
            ? "You are over the 5,000 character limit."
            : showCounter
              ? "You are close to the 5,000 character limit."
              : ""}
        </span>
      </div>

      <div ref={turnstile.containerRef} className="inquiry-form__turnstile" />
      {turnstile.status === "failed" && (
        <div className="confirm confirm--error" role="alert">
          <strong>Our spam check couldn't load.</strong> This often happens with an ad blocker or a
          strict privacy setting. Please allow challenges.cloudflare.com, then try again. What
          you've typed is still here.
          <button type="button" className="btn btn--ghost btn--sm inquiry-form__retry" onClick={turnstile.retry}>
            Try again
          </button>
        </div>
      )}

      {/* Keeps focus in the field on click, so a new error appearing on
          blur can't move the button out from under the pointer. */}
      <button type="submit" className="btn btn--primary inquiry-form__send" disabled={sending || turnstile.status === "failed"}
        aria-busy={sending} onMouseDown={(e) => e.preventDefault()}>
        {sending && <span className="inquiry-form__spinner" aria-hidden="true" />}
        {sending ? "Sending…" : "Send message"}
      </button>

      {failure && (
        <div className="confirm confirm--error" role="alert">
          <strong>Your message wasn't sent.</strong> {failure}
        </div>
      )}
      <div role="status" ref={confirmationRef}>
        {sentTo !== null && (
          <div className="confirm">
            <strong>Message sent.</strong> Thanks, {sentTo}. We'll reply as soon as we can.
          </div>
        )}
      </div>

      <p className="inquiry-form__privacy">
        We only use your name, email and phone number to reply to your inquiry, and we don't share
        them with anyone. Read our{" "}
        <Link to="/privacy" target="_blank" rel="noopener">
          Privacy Policy<span className="inquiry-form__sr-only"> (opens in a new tab)</span>
        </Link>.
      </p>
    </form>
  );
}
