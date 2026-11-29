```tsx
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from "react";

type FieldName = "email" | "password";

interface FormValues {
  email: string;
  password: string;
  remember: boolean;
}

type FormErrors = Partial<Record<FieldName, string>>;

type Status = "idle" | "invalid" | "submitting" | "error" | "success";

/** Built-in sample data: the one account this demo accepts. */
const SAMPLE_ACCOUNT = {
  name: "Alex Morgan",
  email: "alex@example.com",
  password: "sunflower42",
} as const;

const INITIAL_VALUES: FormValues = { email: "", password: "", remember: false };
const FIELD_ORDER: FieldName[] = ["email", "password"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;
const SIMULATED_DELAY_MS = 900;

function validateField(name: FieldName, values: FormValues): string | undefined {
  if (name === "email") {
    const email = values.email.trim();
    if (!email) return "Enter your email address.";
    if (!EMAIL_PATTERN.test(email)) {
      return "Enter a valid email address, like name@example.com.";
    }
    return undefined;
  }

  if (!values.password) return "Enter your password.";
  if (values.password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return undefined;
}

function validateAll(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  for (const name of FIELD_ORDER) {
    const message = validateField(name, values);
    if (message) errors[name] = message;
  }
  return errors;
}

function isFieldName(name: string): name is FieldName {
  return name === "email" || name === "password";
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="lf-error">
      <svg
        className="lf-error-icon"
        viewBox="0 0 20 20"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <rect x="9" y="4.75" width="2" height="7" rx="1" fill="#ffffff" />
        <circle cx="10" cy="14.6" r="1.25" fill="#ffffff" />
      </svg>
      <span>
        <span className="lf-sr-only">Error: </span>
        {message}
      </span>
    </p>
  );
}

export default function LoginForm() {
  const uid = useId();
  const ids = {
    title: `${uid}-title`,
    email: `${uid}-email`,
    emailError: `${uid}-email-error`,
    password: `${uid}-password`,
    passwordHint: `${uid}-password-hint`,
    passwordError: `${uid}-password-error`,
    remember: `${uid}-remember`,
  };

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [formMessage, setFormMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timerRef = useRef<number | null>(null);
  const pendingFocusRef = useRef<"heading" | "email" | null>(null);

  const fieldRefs = { email: emailRef, password: passwordRef };
  const isSubmitting = status === "submitting";

  // Cancel the simulated request if the component unmounts.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Move focus after the view swaps so keyboard and screen reader users keep their place.
  useEffect(() => {
    if (pendingFocusRef.current === "heading") headingRef.current?.focus();
    if (pendingFocusRef.current === "email") emailRef.current?.focus();
    pendingFocusRef.current = null;
  });

  const clearFormMessage = () => {
    setStatus("idle");
    setFormMessage("");
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, type, value, checked } = event.target;
    const nextValues: FormValues = {
      ...values,
      [name]: type === "checkbox" ? checked : value,
    };
    setValues(nextValues);

    if (!isFieldName(name)) return;

    if (status === "error") clearFormMessage();

    // Clear an error as soon as the field becomes valid; new errors wait for blur or submit.
    if (errors[name] && !validateField(name, nextValues)) {
      const nextErrors = { ...errors };
      delete nextErrors[name];
      setErrors(nextErrors);
      if (status === "invalid" && Object.keys(nextErrors).length === 0) {
        clearFormMessage();
      }
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const { name } = event.target;
    if (!hasSubmitted || !isFieldName(name)) return;

    const message = validateField(name, values);
    setErrors((prev) => {
      if (prev[name] === message) return prev;
      const next = { ...prev };
      if (message) next[name] = message;
      else delete next[name];
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setHasSubmitted(true);
    setAttempt((n) => n + 1);

    const nextErrors = validateAll(values);
    setErrors(nextErrors);

    const invalidFields = FIELD_ORDER.filter((name) => nextErrors[name]);
    if (invalidFields.length > 0) {
      setStatus("invalid");
      setFormMessage(
        invalidFields.length === 1
          ? "There is 1 problem with the form. Fix the highlighted field and try again."
          : `There are ${invalidFields.length} problems with the form. Fix the highlighted fields and try again.`
      );
      fieldRefs[invalidFields[0]].current?.focus();
      return;
    }

    setStatus("submitting");
    setFormMessage("");

    const submitted = values;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const matches =
        submitted.email.trim().toLowerCase() === SAMPLE_ACCOUNT.email &&
        submitted.password === SAMPLE_ACCOUNT.password;

      if (matches) {
        pendingFocusRef.current = "heading";
        setStatus("success");
        setFormMessage("");
      } else {
        setStatus("error");
        setFormMessage(
          "That email and password don’t match our records. Check them and try again, or use the demo account below."
        );
      }
    }, SIMULATED_DELAY_MS);
  };

  const handleUseDemo = () => {
    if (isSubmitting) return;
    setValues((prev) => ({
      ...prev,
      email: SAMPLE_ACCOUNT.email,
      password: SAMPLE_ACCOUNT.password,
    }));
    setErrors({});
    clearFormMessage();
  };

  const handleSignOut = () => {
    pendingFocusRef.current = "email";
    setValues(INITIAL_VALUES);
    setErrors({});
    setHasSubmitted(false);
    setShowPassword(false);
    clearFormMessage();
  };

  const showFormMessage =
    (status === "invalid" || status === "error") && formMessage !== "";

  const passwordDescribedBy = [
    errors.password ? ids.passwordError : null,
    ids.passwordHint,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="lf-page">
      <style>{STYLES}</style>

      <div className="lf-card">
        {status === "success" ? (
          <div className="lf-success">
            <div className="lf-success-badge" aria-hidden="true">
              ✓
            </div>
            <h1 id={ids.title} ref={headingRef} tabIndex={-1} className="lf-title">
              Welcome back, {SAMPLE_ACCOUNT.name.split(" ")[0]}!
            </h1>
            <p className="lf-text">
              You’re signed in as <strong>{SAMPLE_ACCOUNT.email}</strong>.
            </p>
            <p className="lf-text lf-muted">
              {values.remember
                ? "“Remember me” is on, so you’ll stay signed in on this device."
                : "“Remember me” is off, so you’ll be signed out when you close your browser."}
            </p>
            <button
              type="button"
              className="lf-button lf-button-secondary"
              onClick={handleSignOut}
            >
              Sign out
            </button>
          </div>
        ) : (
          <>
            <h1 id={ids.title} className="lf-title">
              Sign in
            </h1>
            <p className="lf-text lf-muted">Email and password are required.</p>

            <div className="lf-alert-region" role="alert">
              {showFormMessage && (
                <p key={attempt} className="lf-alert">
                  {formMessage}
                </p>
              )}
            </div>
            <p className="lf-sr-only" role="status">
              {isSubmitting ? "Signing in, please wait." : ""}
            </p>

            <form
              className="lf-form"
              noValidate
              onSubmit={handleSubmit}
              aria-labelledby={ids.title}
            >
              <div className="lf-field">
                <label htmlFor={ids.email} className="lf-label">
                  Email address
                </label>
                <input
                  ref={emailRef}
                  id={ids.email}
                  name="email"
                  type="email"
                  className="lf-input"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? ids.emailError : undefined}
                />
                <FieldError id={ids.emailError} message={errors.email} />
              </div>

              <div className="lf-field">
                <label htmlFor={ids.password} className="lf-label">
                  Password
                </label>
                <p id={ids.passwordHint} className="lf-hint">
                  At least {MIN_PASSWORD_LENGTH} characters.
                </p>
                <div className="lf-password">
                  <input
                    ref={passwordRef}
                    id={ids.password}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className="lf-input lf-input-password"
                    autoComplete="current-password"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={errors.password ? true : undefined}
                    aria-describedby={passwordDescribedBy}
                  />
                  <button
                    type="button"
                    className="lf-toggle"
                    aria-controls={ids.password}
                    onClick={() => setShowPassword((shown) => !shown)}
                  >
                    {showPassword ? "Hide" : "Show"}
                    <span className="lf-sr-only"> password</span>
                  </button>
                </div>
                <FieldError id={ids.passwordError} message={errors.password} />
              </div>

              <div className="lf-checkbox">
                <input
                  id={ids.remember}
                  name="remember"
                  type="checkbox"
                  checked={values.remember}
                  onChange={handleChange}
                />
                <label htmlFor={ids.remember}>Remember me</label>
              </div>

              <button
                type="submit"
                className="lf-button"
                aria-disabled={isSubmitting || undefined}
              >
                {isSubmitting ? (
                  <>
                    <span className="lf-spinner" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="lf-demo">
              <h2 className="lf-demo-title">Demo account</h2>
              <dl className="lf-demo-list">
                <div>
                  <dt>Email</dt>
                  <dd>{SAMPLE_ACCOUNT.email}</dd>
                </div>
                <div>
                  <dt>Password</dt>
                  <dd>{SAMPLE_ACCOUNT.password}</dd>
                </div>
              </dl>
              <button type="button" className="lf-link-button" onClick={handleUseDemo}>
                Fill in demo account
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const STYLES = `
.lf-page {
  --lf-bg: #eef1f7;
  --lf-surface: #ffffff;
  --lf-text: #161b26;
  --lf-muted: #475467;
  --lf-border: #6b7385;
  --lf-primary: #2347c5;
  --lf-primary-hover: #1a3699;
  --lf-error: #b42318;
  --lf-error-bg: #fef3f2;
  --lf-success: #067647;
  --lf-success-bg: #ecfdf3;
  --lf-focus: #2347c5;
  box-sizing: border-box;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  background: var(--lf-bg);
  color: var(--lf-text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.lf-page *, .lf-page *::before, .lf-page *::after { box-sizing: inherit; }
.lf-page :focus-visible { outline: 3px solid var(--lf-focus); outline-offset: 2px; }

.lf-card {
  width: 100%;
  max-width: 420px;
  padding: 32px 28px;
  background: var(--lf-surface);
  border: 1px solid #d0d5dd;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(16, 24, 40, 0.08);
}
@media (max-width: 480px) {
  .lf-card { padding: 24px 20px; }
}

.lf-title { margin: 0 0 4px; font-size: 1.75rem; line-height: 1.2; font-weight: 700; }
.lf-title:focus { outline: none; }
.lf-text { margin: 0 0 16px; }
.lf-muted { color: var(--lf-muted); }

.lf-alert {
  margin: 0 0 16px;
  padding: 12px 14px;
  color: var(--lf-error);
  background: var(--lf-error-bg);
  border: 1px solid var(--lf-error);
  border-left-width: 4px;
  border-radius: 8px;
  font-weight: 500;
}

.lf-form { display: flex; flex-direction: column; gap: 20px; margin-top: 8px; }
.lf-field { display: flex; flex-direction: column; gap: 6px; }
.lf-label { font-weight: 600; }
.lf-hint { margin: 0; font-size: 0.875rem; color: var(--lf-muted); }

.lf-input {
  width: 100%;
  min-height: 48px;
  padding: 10px 14px;
  font: inherit;
  color: var(--lf-text);
  background: #ffffff;
  border: 1px solid var(--lf-border);
  border-radius: 8px;
}
.lf-input:hover { border-color: #3f4655; }
.lf-input[aria-invalid="true"] { border: 2px solid var(--lf-error); padding: 9px 13px; }

.lf-password { position: relative; }
.lf-input-password { padding-right: 84px; }
.lf-input-password[aria-invalid="true"] { padding-right: 83px; }
.lf-toggle {
  position: absolute;
  top: 50%;
  right: 6px;
  transform: translateY(-50%);
  min-width: 64px;
  min-height: 36px;
  padding: 6px 10px;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--lf-primary);
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
}
.lf-toggle:hover { background: #eef2ff; text-decoration: underline; }

.lf-error {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 2px 0 0;
  color: var(--lf-error);
  font-size: 0.9375rem;
  font-weight: 500;
}
.lf-error-icon { flex: none; width: 18px; height: 18px; margin-top: 2px; }

.lf-checkbox { display: flex; align-items: center; gap: 10px; min-height: 44px; margin-top: -6px; }
.lf-checkbox input {
  flex: none;
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--lf-primary);
  cursor: pointer;
}
.lf-checkbox label { padding: 8px 0; cursor: pointer; }

.lf-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  padding: 12px 20px;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: var(--lf-primary);
  border: 2px solid var(--lf-primary);
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.lf-button:hover { background: var(--lf-primary-hover); border-color: var(--lf-primary-hover); }
.lf-button[aria-disabled="true"] { cursor: progress; opacity: 0.85; }
.lf-button-secondary { color: var(--lf-primary); background: #ffffff; }
.lf-button-secondary:hover { color: var(--lf-primary-hover); background: #eef2ff; border-color: var(--lf-primary); }

.lf-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.45);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: lf-spin 0.8s linear infinite;
}
@keyframes lf-spin { to { transform: rotate(360deg); } }

.lf-demo {
  margin-top: 24px;
  padding: 16px;
  background: #f9fafb;
  border: 1px dashed #98a2b3;
  border-radius: 12px;
}
.lf-demo-title { margin: 0 0 8px; font-size: 1rem; font-weight: 700; }
.lf-demo-list { display: grid; gap: 4px; margin: 0 0 4px; }
.lf-demo-list div { display: flex; flex-wrap: wrap; gap: 8px; }
.lf-demo-list dt { min-width: 80px; font-weight: 600; }
.lf-demo-list dd {
  margin: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  word-break: break-all;
}
.lf-link-button {
  min-height: 44px;
  padding: 8px 0;
  font: inherit;
  font-weight: 600;
  color: var(--lf-primary);
  background: none;
  border: none;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.lf-link-button:hover { color: var(--lf-primary-hover); text-decoration-thickness: 2px; }

.lf-success { text-align: center; }
.lf-success .lf-title { margin-bottom: 12px; }
.lf-success-badge {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--lf-success);
  background: var(--lf-success-bg);
  border-radius: 50%;
}

.lf-sr-only {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: reduce) {
  .lf-spinner { animation: none; }
  .lf-button { transition: none; }
}

@media (forced-colors: active) {
  .lf-input[aria-invalid="true"] { border-style: double; border-width: 3px; }
  .lf-button, .lf-alert { border-color: CanvasText; }
}
`;
```
