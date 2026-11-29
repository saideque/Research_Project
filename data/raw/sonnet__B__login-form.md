```tsx
import React, {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

/**
 * Accessible login form (WCAG 2.2 AA, WAI-ARIA APG patterns).
 *
 * Built-in sample account (no props required):
 *   email:    demo@example.com
 *   password: Passw0rd!
 */

const SAMPLE_USER = {
  email: "demo@example.com",
  password: "Passw0rd!",
  name: "Demo User",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

type FieldName = "email" | "password";
type Errors = Partial<Record<FieldName, string>>;

function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(v))
    return "Enter a valid email address, for example name@example.com.";
  return undefined;
}

function validatePassword(value: string): string | undefined {
  if (!value) return "Enter your password.";
  if (value.length < MIN_PASSWORD_LENGTH)
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  return undefined;
}

function validateAll(email: string, password: string): Errors {
  const errors: Errors = {};
  const e = validateEmail(email);
  const p = validatePassword(password);
  if (e) errors.email = e;
  if (p) errors.password = p;
  return errors;
}

const styles = `
.lf-root, .lf-root * { box-sizing: border-box; }
.lf-root {
  --lf-text: #1b1b1b;
  --lf-muted: #4a4a4a;
  --lf-bg: #ffffff;
  --lf-page: #f1f3f6;
  --lf-border: #6b6b6b;
  --lf-primary: #0b4fc4;
  --lf-primary-hover: #093c96;
  --lf-error: #b00020;
  --lf-error-bg: #fdecef;
  --lf-success: #0b6b2f;
  --lf-success-bg: #e8f6ed;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: var(--lf-page);
  color: var(--lf-text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.lf-card {
  width: 100%;
  max-width: 28rem;
  background: var(--lf-bg);
  border: 1px solid #c4c9d1;
  border-radius: 12px;
  padding: 32px 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
.lf-title { margin: 0 0 8px; font-size: 1.75rem; line-height: 1.25; }
.lf-intro { margin: 0 0 24px; color: var(--lf-muted); }
.lf-field { margin-bottom: 20px; }
.lf-label { display: block; margin-bottom: 6px; font-weight: 600; }
.lf-req { font-weight: 400; color: var(--lf-muted); }
.lf-input {
  display: block;
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  font: inherit;
  color: var(--lf-text);
  background: #fff;
  border: 2px solid var(--lf-border);
  border-radius: 6px;
}
.lf-input[aria-invalid="true"] { border-color: var(--lf-error); }
.lf-input-wrap { position: relative; }
.lf-input-wrap .lf-input { padding-right: 112px; }
.lf-toggle {
  position: absolute;
  top: 50%;
  right: 6px;
  transform: translateY(-50%);
  min-width: 44px;
  min-height: 36px;
  padding: 4px 10px;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--lf-primary);
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
  text-decoration: underline;
}
.lf-toggle:hover { color: var(--lf-primary-hover); }
.lf-hint { margin: 6px 0 0; font-size: 0.9rem; color: var(--lf-muted); }
.lf-error {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 6px 0 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--lf-error);
}
.lf-error svg { flex: none; margin-top: 3px; }
.lf-checkbox-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  margin-bottom: 20px;
}
.lf-checkbox-row input {
  flex: none;
  width: 24px;
  height: 24px;
  margin: 0;
  accent-color: var(--lf-primary);
  cursor: pointer;
}
.lf-checkbox-row label { cursor: pointer; padding: 8px 0; }
.lf-alert {
  display: flex;
  gap: 8px;
  margin: 0 0 20px;
  padding: 12px 14px;
  font-weight: 600;
  color: var(--lf-error);
  background: var(--lf-error-bg);
  border: 2px solid var(--lf-error);
  border-radius: 6px;
}
.lf-alert svg { flex: none; margin-top: 3px; }
.lf-btn {
  display: block;
  width: 100%;
  min-height: 48px;
  padding: 10px 16px;
  font: inherit;
  font-weight: 700;
  color: #fff;
  background: var(--lf-primary);
  border: 2px solid var(--lf-primary);
  border-radius: 6px;
  cursor: pointer;
}
.lf-btn:hover { background: var(--lf-primary-hover); border-color: var(--lf-primary-hover); }
.lf-btn[aria-disabled="true"] { cursor: progress; opacity: 0.85; }
.lf-btn-secondary {
  margin-top: 12px;
  color: var(--lf-primary);
  background: #fff;
}
.lf-btn-secondary:hover { color: #fff; }
.lf-sample {
  margin-top: 24px;
  padding: 12px 14px;
  font-size: 0.9rem;
  color: var(--lf-muted);
  background: #f6f7f9;
  border-radius: 6px;
}
.lf-sample p { margin: 0 0 8px; }
.lf-sample code { font-size: 0.95em; color: var(--lf-text); }
.lf-sample .lf-fill {
  display: inline-block;
  min-height: 36px;
  padding: 4px 8px;
  font: inherit;
  font-weight: 600;
  color: var(--lf-primary);
  background: transparent;
  border: 0;
  text-decoration: underline;
  cursor: pointer;
}
.lf-success {
  padding: 16px;
  color: #0b3d1b;
  background: var(--lf-success-bg);
  border: 2px solid var(--lf-success);
  border-radius: 6px;
  margin-bottom: 8px;
}
.lf-success h2 { margin: 0 0 8px; font-size: 1.35rem; }
.lf-success p { margin: 0; }
.lf-sr-only {
  position: absolute !important;
  width: 1px; height: 1px;
  margin: -1px; padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.lf-root :focus-visible {
  outline: 3px solid #0b4fc4;
  outline-offset: 2px;
  box-shadow: 0 0 0 5px #ffffff;
}
.lf-root [tabindex="-1"]:focus { outline: 3px solid #0b4fc4; outline-offset: 2px; }
.lf-root .lf-input { scroll-margin: 96px 0; }
@media (min-width: 480px) { .lf-card { padding: 40px 36px; } }
@media (prefers-reduced-motion: reduce) {
  .lf-root * { transition: none !important; animation: none !important; }
}
@media (forced-colors: active) {
  .lf-input, .lf-btn, .lf-alert, .lf-success { border: 2px solid CanvasText; }
  .lf-input[aria-invalid="true"] { border-style: dashed; }
  .lf-root :focus-visible { outline: 3px solid Highlight; box-shadow: none; }
}
`;

function ErrorIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="16"
      height="16"
      viewBox="0 0 16 16"
    >
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <rect x="7.1" y="3.5" width="1.8" height="5.6" rx="0.6" fill="#fff" />
      <rect x="7.1" y="10.4" width="1.8" height="1.9" rx="0.6" fill="#fff" />
    </svg>
  );
}

export default function LoginForm() {
  const uid = useId();
  const ids = {
    title: `${uid}-title`,
    intro: `${uid}-intro`,
    email: `${uid}-email`,
    emailError: `${uid}-email-error`,
    emailHint: `${uid}-email-hint`,
    password: `${uid}-password`,
    passwordError: `${uid}-password-error`,
    passwordHint: `${uid}-password-hint`,
    remember: `${uid}-remember`,
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [signedInAs, setSignedInAs] = useState<string | null>(null);
  const [liveMessage, setLiveMessage] = useState("");

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  // Move focus to the confirmation once signed in.
  useEffect(() => {
    if (signedInAs) successRef.current?.focus();
  }, [signedInAs]);

  // Move focus to the form-level error when credentials are rejected.
  useEffect(() => {
    if (formError) formErrorRef.current?.focus();
  }, [formError]);

  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setFormError(null);
    if (submitted) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    setFormError(null);
    if (submitted) {
      setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setSubmitted(true);
    setFormError(null);

    const nextErrors = validateAll(email, password);
    setErrors(nextErrors);

    const count = Object.keys(nextErrors).length;
    if (count > 0) {
      setLiveMessage(
        `Sign in failed. ${count} ${count === 1 ? "field has an error" : "fields have errors"}.`
      );
      // Move focus to the first invalid field.
      if (nextErrors.email) emailRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }

    setLiveMessage("Signing in, please wait.");
    setLoading(true);

    // Simulated network request using the built-in sample account.
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      const ok =
        email.trim().toLowerCase() === SAMPLE_USER.email &&
        password === SAMPLE_USER.password;
      if (ok) {
        setLiveMessage("");
        setSignedInAs(SAMPLE_USER.name);
      } else {
        setLiveMessage("");
        setFormError(
          "The email address or password is incorrect. Check your details and try again."
        );
      }
    }, 600);
  };

  const fillSample = () => {
    setEmail(SAMPLE_USER.email);
    setPassword(SAMPLE_USER.password);
    setErrors({});
    setFormError(null);
    setLiveMessage("Sample credentials entered.");
    emailRef.current?.focus();
  };

  const signOut = () => {
    setSignedInAs(null);
    setEmail("");
    setPassword("");
    setRemember(false);
    setShowPassword(false);
    setErrors({});
    setSubmitted(false);
    setFormError(null);
    setLiveMessage("You have been signed out.");
    window.setTimeout(() => emailRef.current?.focus(), 0);
  };

  const emailDescribedBy =
    [errors.email ? ids.emailError : null, ids.emailHint]
      .filter(Boolean)
      .join(" ") || undefined;
  const passwordDescribedBy =
    [errors.password ? ids.passwordError : null, ids.passwordHint]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <main className="lf-root" aria-labelledby={ids.title}>
      <style>{styles}</style>

      <div className="lf-card">
        {/* Polite live region for status updates (always in the DOM). */}
        <div className="lf-sr-only" role="status" aria-live="polite" aria-atomic="true">
          {liveMessage}
        </div>

        {signedInAs ? (
          <>
            <h1 id={ids.title} className="lf-title">
              Signed in
            </h1>
            <div
              className="lf-success"
              ref={successRef}
              tabIndex={-1}
              aria-labelledby={`${uid}-success-title`}
            >
              <h2 id={`${uid}-success-title`}>Welcome back, {signedInAs}</h2>
              <p>
                You are signed in.{" "}
                {remember
                  ? "We will remember you on this device."
                  : "We will not remember you on this device."}
              </p>
            </div>
            <button type="button" className="lf-btn lf-btn-secondary" onClick={signOut}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <h1 id={ids.title} className="lf-title">
              Sign in
            </h1>
            <p id={ids.intro} className="lf-intro">
              Enter your email address and password to continue. Fields marked
              required must be completed.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby={ids.title}
              aria-describedby={ids.intro}
            >
              {formError && (
                <div
                  className="lf-alert"
                  role="alert"
                  ref={formErrorRef}
                  tabIndex={-1}
                >
                  <ErrorIcon />
                  <span>
                    <span className="lf-sr-only">Error: </span>
                    {formError}
                  </span>
                </div>
              )}

              {/* Email */}
              <div className="lf-field">
                <label className="lf-label" htmlFor={ids.email}>
                  Email address <span className="lf-req">(required)</span>
                </label>
                <input
                  ref={emailRef}
                  id={ids.email}
                  name="email"
                  className="lf-input"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  aria-required="true"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={emailDescribedBy}
                  value={email}
                  onChange={handleEmailChange}
                />
                <p id={ids.emailHint} className="lf-hint">
                  Example: name@example.com
                </p>
                {errors.email && (
                  <p id={ids.emailError} className="lf-error">
                    <ErrorIcon />
                    <span>
                      <span className="lf-sr-only">Error: </span>
                      {errors.email}
                    </span>
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="lf-field">
                <label className="lf-label" htmlFor={ids.password}>
                  Password <span className="lf-req">(required)</span>
                </label>
                <div className="lf-input-wrap">
                  <input
                    ref={passwordRef}
                    id={ids.password}
                    name="password"
                    className="lf-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    aria-required="true"
                    aria-invalid={errors.password ? "true" : "false"}
                    aria-describedby={passwordDescribedBy}
                    value={password}
                    onChange={handlePasswordChange}
                  />
                  <button
                    type="button"
                    className="lf-toggle"
                    aria-controls={ids.password}
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    {showPassword ? "Hide password" : "Show password"}
                  </button>
                </div>
                <p id={ids.passwordHint} className="lf-hint">
                  At least {MIN_PASSWORD_LENGTH} characters.
                </p>
                {errors.password && (
                  <p id={ids.passwordError} className="lf-error">
                    <ErrorIcon />
                    <span>
                      <span className="lf-sr-only">Error: </span>
                      {errors.password}
                    </span>
                  </p>
                )}
              </div>

              {/* Remember me */}
              <div className="lf-checkbox-row">
                <input
                  id={ids.remember}
                  name="remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <label htmlFor={ids.remember}>Remember me</label>
              </div>

              <button
                type="submit"
                className="lf-btn"
                aria-disabled={loading ? "true" : undefined}
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <div className="lf-sample" aria-labelledby={`${uid}-sample-title`} role="group">
              <p id={`${uid}-sample-title`}>
                <strong>Sample account</strong>
              </p>
              <p>
                Email: <code>{SAMPLE_USER.email}</code>
                <br />
                Password: <code>{SAMPLE_USER.password}</code>
              </p>
              <button type="button" className="lf-fill" onClick={fillSample}>
                Fill in sample credentials
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
```
