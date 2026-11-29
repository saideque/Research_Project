```tsx
import * as React from "react";

/* -------------------------------------------------------------------------- */
/* Types & built-in sample data                                               */
/* -------------------------------------------------------------------------- */

type Field = "email" | "password";
type FieldErrors = Partial<Record<Field, string>>;
type Status = "idle" | "submitting" | "success";
type FocusTarget = "summary" | "success" | "formHeading";

interface FormValues {
  email: string;
  password: string;
  remember: boolean;
}

interface SignedInUser {
  name: string;
  email: string;
  remember: boolean;
}

const APP_NAME = "Sample App";

/** Built-in sample account so the component works without any props. */
const SAMPLE_ACCOUNT = {
  name: "Alex Morgan",
  email: "demo@example.com",
  password: "Passw0rd!",
} as const;

const INITIAL_VALUES: FormValues = { email: "", password: "", remember: false };
const FIELD_ORDER: readonly Field[] = ["email", "password"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const SIMULATED_DELAY_MS = 900;

/* -------------------------------------------------------------------------- */
/* Validation helpers                                                         */
/* -------------------------------------------------------------------------- */

function validateField(field: Field, values: FormValues): string | undefined {
  if (field === "email") {
    const email = values.email.trim();
    if (!email) return "Enter your email address.";
    if (!EMAIL_PATTERN.test(email)) {
      return "Enter an email address in the correct format, like name@example.com.";
    }
    return undefined;
  }

  if (!values.password) return "Enter your password.";
  if (values.password.length < MIN_PASSWORD_LENGTH) {
    return `Your password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return undefined;
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}

function setFieldError(errors: FieldErrors, field: Field, message: string | undefined): FieldErrors {
  if (errors[field] === message) return errors;
  const next: FieldErrors = { ...errors };
  if (message) next[field] = message;
  else delete next[field];
  return next;
}

/** Joins ids for aria-describedby, omitting empty values. */
function joinIds(...ids: Array<string | false | null | undefined>): string | undefined {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

/* -------------------------------------------------------------------------- */
/* Decorative icon (hidden from assistive technology)                         */
/* -------------------------------------------------------------------------- */

function ErrorIcon() {
  return (
    <svg
      className="lf-error-icon"
      viewBox="0 0 20 20"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      <path d="M10 5.5v5.5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="14.5" r="1.25" fill="#ffffff" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Styles                                                                     */
/* -------------------------------------------------------------------------- */

const STYLES = `
.lf-page,
.lf-page *,
.lf-page *::before,
.lf-page *::after {
  box-sizing: border-box;
}

.lf-page {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  margin: 0;
  padding: 3rem 1rem;
  background: #f3f4f6;
  color: #1a1a1a;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}

.lf-card {
  width: 100%;
  max-width: 28rem;
  padding: 2rem 1.5rem;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.lf-title {
  margin: 0 0 0.5rem;
  font-size: 1.75rem;
  line-height: 1.25;
}

.lf-title:focus-visible {
  outline: 3px solid #1a56db;
  outline-offset: 4px;
  border-radius: 0.125rem;
}

.lf-title:focus:not(:focus-visible) {
  outline: none;
}

.lf-intro {
  margin: 0 0 1.5rem;
  color: #4b5563;
}

.lf-text {
  margin: 0 0 1.5rem;
}

.lf-demo {
  margin: 0 0 1.5rem;
  padding: 0.75rem 1rem;
  background: #eff6ff;
  border: 1px solid #93c5fd;
  border-radius: 0.375rem;
  font-size: 0.9375rem;
}

.lf-demo p {
  margin: 0;
}

.lf-demo code {
  padding: 0 0.25rem;
  background: #ffffff;
  border-radius: 0.25rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9375rem;
}

.lf-summary {
  margin: 0 0 1.5rem;
  padding: 1rem 1.25rem;
  background: #fef2f2;
  border: 3px solid #b91c1c;
  border-radius: 0.375rem;
}

.lf-summary-title {
  margin: 0 0 0.5rem;
  font-size: 1.125rem;
  line-height: 1.4;
}

.lf-summary-title:focus {
  outline: 3px solid #1a1a1a;
  outline-offset: 3px;
  border-radius: 0.125rem;
}

.lf-summary p {
  margin: 0;
}

.lf-summary-list {
  margin: 0;
  padding-left: 1.25rem;
}

.lf-summary-list li + li {
  margin-top: 0.25rem;
}

.lf-summary a {
  color: #b91c1c;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.15em;
}

.lf-summary a:hover {
  text-decoration-thickness: 2px;
}

.lf-summary a:focus-visible {
  outline: 3px solid #1a56db;
  outline-offset: 2px;
  border-radius: 0.125rem;
}

.lf-field {
  margin: 0 0 1.25rem;
}

.lf-label {
  display: block;
  margin: 0 0 0.25rem;
  font-weight: 600;
}

.lf-required {
  font-weight: 400;
  color: #4b5563;
}

.lf-hint {
  margin: 0 0 0.5rem;
  color: #4b5563;
  font-size: 0.9375rem;
}

.lf-input {
  display: block;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #1a1a1a;
  background: #ffffff;
  border: 2px solid #6b7280;
  border-radius: 0.375rem;
}

.lf-input:focus {
  outline: 3px solid #1a56db;
  outline-offset: 2px;
  border-color: #1a56db;
}

.lf-input--invalid {
  border-color: #b91c1c;
}

.lf-password-row {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
}

.lf-password-row .lf-input {
  flex: 1 1 auto;
  min-width: 0;
}

.lf-error {
  display: flex;
  align-items: flex-start;
  gap: 0.375rem;
  margin: 0.375rem 0 0;
  color: #b91c1c;
  font-weight: 600;
}

.lf-error-icon {
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  margin-top: 0.125rem;
}

.lf-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin: 0 0 1.5rem;
}

.lf-checkbox-input {
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin: 0;
  accent-color: #1a56db;
  cursor: pointer;
}

.lf-checkbox-input:focus-visible {
  outline: 3px solid #1a56db;
  outline-offset: 2px;
}

.lf-checkbox-label {
  font-weight: 600;
  cursor: pointer;
}

.lf-checkbox .lf-hint {
  margin: 0;
}

.lf-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  font: inherit;
  font-weight: 600;
  border: 2px solid transparent;
  border-radius: 0.375rem;
  cursor: pointer;
}

.lf-button:focus-visible {
  outline: 3px solid #1a56db;
  outline-offset: 3px;
}

.lf-button--primary {
  width: 100%;
  color: #ffffff;
  background: #1a56db;
}

.lf-button--primary:hover {
  background: #1e429f;
}

.lf-button--primary[aria-disabled="true"] {
  background: #4b5563;
  cursor: progress;
}

.lf-button--secondary {
  flex: none;
  color: #1a1a1a;
  background: #ffffff;
  border-color: #6b7280;
}

.lf-button--secondary:hover {
  background: #f3f4f6;
}

.lf-visually-hidden {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

@media (max-width: 30rem) {
  .lf-page {
    padding: 1.5rem 1rem;
  }
  .lf-card {
    padding: 1.5rem 1rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .lf-button,
  .lf-input {
    transition: background-color 120ms ease, border-color 120ms ease;
  }
}

@media (forced-colors: active) {
  .lf-button {
    border-color: ButtonText;
  }
  .lf-summary {
    border-color: CanvasText;
  }
  .lf-input--invalid {
    border-style: dashed;
  }
}
`;

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function LoginForm() {
  const uid = React.useId();
  const ids = {
    formHeading: `${uid}-form-heading`,
    summaryHeading: `${uid}-summary-heading`,
    email: `${uid}-email`,
    emailError: `${uid}-email-error`,
    password: `${uid}-password`,
    passwordHint: `${uid}-password-hint`,
    passwordError: `${uid}-password-error`,
    remember: `${uid}-remember`,
    rememberHint: `${uid}-remember-hint`,
    successHeading: `${uid}-success-heading`,
  };

  const [values, setValues] = React.useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [authError, setAuthError] = React.useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = React.useState(false);
  const [status, setStatus] = React.useState<Status>("idle");
  const [showPassword, setShowPassword] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const [signedInUser, setSignedInUser] = React.useState<SignedInUser | null>(null);
  const [focusRequest, setFocusRequest] = React.useState<{ target: FocusTarget; seq: number } | null>(
    null
  );

  const formHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const summaryHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const successHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);
  const timerRef = React.useRef<number | null>(null);

  const isSubmitting = status === "submitting";
  const fieldErrorItems = FIELD_ORDER.filter((field) => Boolean(errors[field])).map((field) => ({
    field,
    message: errors[field] as string,
  }));
  const showSummary = fieldErrorItems.length > 0 || authError !== null;
  const summaryTitle = authError
    ? "We couldn't sign you in"
    : fieldErrorItems.length === 1
      ? "There is 1 problem with your sign-in details"
      : `There are ${fieldErrorItems.length} problems with your sign-in details`;

  /* Clear any pending simulated request on unmount. */
  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  /* Keep the document title meaningful (WCAG 2.4.2) and restore it on unmount. */
  React.useEffect(() => {
    const originalTitle = document.title;
    return () => {
      document.title = originalTitle;
    };
  }, []);

  React.useEffect(() => {
    if (status === "success") document.title = `Signed in – ${APP_NAME}`;
    else if (showSummary) document.title = `Error: Sign in – ${APP_NAME}`;
    else document.title = `Sign in – ${APP_NAME}`;
  }, [status, showSummary]);

  /* Move focus only after the target element has been rendered. */
  React.useEffect(() => {
    if (!focusRequest) return;
    const element =
      focusRequest.target === "summary"
        ? summaryHeadingRef.current
        : focusRequest.target === "success"
          ? successHeadingRef.current
          : formHeadingRef.current;
    element?.focus();
  }, [focusRequest]);

  const requestFocus = (target: FocusTarget) => {
    setFocusRequest((prev) => ({ target, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleTextChange = (field: Field) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValues: FormValues = { ...values, [field]: event.target.value };
    setValues(nextValues);
    if (authError) setAuthError(null);
    // Remove an existing error as soon as the field becomes valid.
    if (errors[field] && !validateField(field, nextValues)) {
      setErrors((prev) => setFieldError(prev, field, undefined));
    }
  };

  const handleBlur = (field: Field) => () => {
    // Only re-validate on blur after the first submit attempt.
    if (!hasSubmitted) return;
    const message = validateField(field, values);
    setErrors((prev) => setFieldError(prev, field, message));
  };

  const handleRememberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked;
    setValues((prev) => ({ ...prev, remember: checked }));
  };

  const togglePasswordVisibility = () => {
    const next = !showPassword;
    setShowPassword(next);
    setAnnouncement(next ? "Your password is visible." : "Your password is hidden.");
  };

  const focusField = (field: Field) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const input = field === "email" ? emailRef.current : passwordRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    // Scroll the whole field (including its label) into view.
    const wrapper = input.closest(".lf-field");
    (wrapper ?? input).scrollIntoView({ block: "start" });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setHasSubmitted(true);
    setAuthError(null);

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setAnnouncement("");
      requestFocus("summary");
      return;
    }

    const submitted = values;
    setStatus("submitting");
    setAnnouncement("Signing in, please wait.");

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const isValidAccount =
        submitted.email.trim().toLowerCase() === SAMPLE_ACCOUNT.email &&
        submitted.password === SAMPLE_ACCOUNT.password;

      if (isValidAccount) {
        setSignedInUser({
          name: SAMPLE_ACCOUNT.name,
          email: SAMPLE_ACCOUNT.email,
          remember: submitted.remember,
        });
        setShowPassword(false);
        setStatus("success");
        setAnnouncement("");
        requestFocus("success");
      } else {
        setStatus("idle");
        setAuthError(
          "The email address or password you entered is incorrect. Check your details and try again."
        );
        setAnnouncement("");
        requestFocus("summary");
      }
    }, SIMULATED_DELAY_MS);
  };

  const handleSignOut = () => {
    const remembered = signedInUser?.remember ?? false;
    setValues({
      ...INITIAL_VALUES,
      email: remembered && signedInUser ? signedInUser.email : "",
      remember: remembered,
    });
    setErrors({});
    setAuthError(null);
    setHasSubmitted(false);
    setShowPassword(false);
    setSignedInUser(null);
    setStatus("idle");
    setAnnouncement("You have signed out.");
    requestFocus("formHeading");
  };

  return (
    <main className="lf-page">
      <style>{STYLES}</style>

      {status === "success" && signedInUser ? (
        <section className="lf-card" aria-labelledby={ids.successHeading}>
          <h1 id={ids.successHeading} ref={successHeadingRef} tabIndex={-1} className="lf-title">
            Welcome back, {signedInUser.name}
          </h1>
          <p className="lf-intro">
            You are signed in as <strong>{signedInUser.email}</strong>.
          </p>
          <p className="lf-text">
            {signedInUser.remember
              ? "You will stay signed in on this device."
              : "You will be signed out when you close your browser."}
          </p>
          <button type="button" className="lf-button lf-button--primary" onClick={handleSignOut}>
            Sign out
          </button>
        </section>
      ) : (
        <div className="lf-card">
          <h1 id={ids.formHeading} ref={formHeadingRef} tabIndex={-1} className="lf-title">
            Sign in
          </h1>
          <p className="lf-intro">Sign in to your {APP_NAME} account.</p>

          <div className="lf-demo">
            <p>
              <strong>Demo account</strong>
            </p>
            <p>
              Email: <code>{SAMPLE_ACCOUNT.email}</code>
            </p>
            <p>
              Password: <code>{SAMPLE_ACCOUNT.password}</code>
            </p>
          </div>

          {showSummary && (
            <div className="lf-summary">
              <h2
                id={ids.summaryHeading}
                ref={summaryHeadingRef}
                tabIndex={-1}
                className="lf-summary-title"
              >
                {summaryTitle}
              </h2>
              {authError ? (
                <p>{authError}</p>
              ) : (
                <ul className="lf-summary-list">
                  {fieldErrorItems.map((item) => (
                    <li key={item.field}>
                      <a href={`#${ids[item.field]}`} onClick={focusField(item.field)}>
                        {item.message}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <form noValidate onSubmit={handleSubmit} aria-labelledby={ids.formHeading}>
            {/* Email */}
            <div className="lf-field">
              <label htmlFor={ids.email} className="lf-label">
                Email address <span className="lf-required">(required)</span>
              </label>
              <input
                ref={emailRef}
                id={ids.email}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={joinIds(errors.email && ids.emailError)}
                className={`lf-input${errors.email ? " lf-input--invalid" : ""}`}
                value={values.email}
                onChange={handleTextChange("email")}
                onBlur={handleBlur("email")}
              />
              {errors.email && (
                <p id={ids.emailError} className="lf-error">
                  <ErrorIcon />
                  <span>
                    <span className="lf-visually-hidden">Error: </span>
                    {errors.email}
                  </span>
                </p>
              )}
            </div>

            {/* Password */}
            <div className="lf-field">
              <label htmlFor={ids.password} className="lf-label">
                Password <span className="lf-required">(required)</span>
              </label>
              <p id={ids.passwordHint} className="lf-hint">
                Must be at least {MIN_PASSWORD_LENGTH} characters.
              </p>
              <div className="lf-password-row">
                <input
                  ref={passwordRef}
                  id={ids.password}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={joinIds(errors.password && ids.passwordError, ids.passwordHint)}
                  className={`lf-input${errors.password ? " lf-input--invalid" : ""}`}
                  value={values.password}
                  onChange={handleTextChange("password")}
                  onBlur={handleBlur("password")}
                />
                <button
                  type="button"
                  className="lf-button lf-button--secondary"
                  onClick={togglePasswordVisibility}
                  aria-controls={ids.password}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && (
                <p id={ids.passwordError} className="lf-error">
                  <ErrorIcon />
                  <span>
                    <span className="lf-visually-hidden">Error: </span>
                    {errors.password}
                  </span>
                </p>
              )}
            </div>

            {/* Remember me */}
            <div className="lf-checkbox">
              <input
                id={ids.remember}
                name="remember"
                type="checkbox"
                className="lf-checkbox-input"
                checked={values.remember}
                onChange={handleRememberChange}
                aria-describedby={ids.rememberHint}
              />
              <div>
                <label htmlFor={ids.remember} className="lf-checkbox-label">
                  Remember me
                </label>
                <p id={ids.rememberHint} className="lf-hint">
                  Keep me signed in on this device. Not recommended on shared or public computers.
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="lf-button lf-button--primary"
              aria-disabled={isSubmitting ? true : undefined}
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      )}

      {/* Polite live region for status messages (WCAG 4.1.3). Always rendered so updates are announced. */}
      <div role="status" aria-live="polite" aria-atomic="true" className="lf-visually-hidden">
        {announcement}
      </div>
    </main>
  );
}
```
