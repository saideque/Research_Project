```tsx
import React, { useId, useRef, useState } from "react";

type FormValues = {
  email: string;
  password: string;
  remember: boolean;
};

type FormErrors = {
  email?: string;
  password?: string;
};

// Built-in sample data so the component works with no props.
const SAMPLE_ACCOUNT = {
  email: "demo@example.com",
  password: "Password123",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  const email = values.email.trim();
  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
}

const styles = `
  .lf-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    background: #f3f4f6;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    color: #111827;
    box-sizing: border-box;
  }
  .lf-card {
    width: 100%;
    max-width: 400px;
    background: #ffffff;
    border-radius: 12px;
    padding: 32px 28px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
    box-sizing: border-box;
  }
  .lf-title {
    margin: 0 0 4px;
    font-size: 1.5rem;
    font-weight: 700;
  }
  .lf-subtitle {
    margin: 0 0 24px;
    color: #4b5563;
    font-size: 0.95rem;
  }
  .lf-field {
    margin-bottom: 18px;
  }
  .lf-label {
    display: block;
    margin-bottom: 6px;
    font-size: 0.9rem;
    font-weight: 600;
  }
  .lf-input-wrap {
    display: flex;
    gap: 8px;
  }
  .lf-input {
    flex: 1;
    min-width: 0;
    padding: 10px 12px;
    font-size: 1rem;
    color: #111827;
    background: #ffffff;
    border: 1px solid #6b7280;
    border-radius: 8px;
    box-sizing: border-box;
  }
  .lf-input:focus-visible,
  .lf-toggle:focus-visible,
  .lf-checkbox:focus-visible,
  .lf-submit:focus-visible {
    outline: 3px solid #1d4ed8;
    outline-offset: 2px;
  }
  .lf-input[aria-invalid="true"] {
    border-color: #b91c1c;
    border-width: 2px;
    padding: 9px 11px;
  }
  .lf-toggle {
    padding: 0 12px;
    font-size: 0.85rem;
    font-weight: 600;
    color: #1d4ed8;
    background: #ffffff;
    border: 1px solid #6b7280;
    border-radius: 8px;
    cursor: pointer;
  }
  .lf-error {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: 6px 0 0;
    font-size: 0.875rem;
    color: #b91c1c;
  }
  .lf-error-icon {
    flex: none;
    font-weight: 700;
  }
  .lf-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 22px;
  }
  .lf-checkbox {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: #1d4ed8;
    cursor: pointer;
  }
  .lf-checkbox-label {
    font-size: 0.95rem;
    cursor: pointer;
  }
  .lf-submit {
    width: 100%;
    padding: 12px 16px;
    font-size: 1rem;
    font-weight: 600;
    color: #ffffff;
    background: #1d4ed8;
    border: none;
    border-radius: 8px;
    cursor: pointer;
  }
  .lf-submit:hover:not(:disabled) {
    background: #1e40af;
  }
  .lf-submit:disabled {
    background: #6b7280;
    cursor: not-allowed;
  }
  .lf-status {
    margin: 16px 0 0;
    padding: 10px 12px;
    font-size: 0.9rem;
    border-radius: 8px;
  }
  .lf-status--success {
    color: #14532d;
    background: #dcfce7;
    border: 1px solid #166534;
  }
  .lf-status--error {
    color: #7f1d1d;
    background: #fee2e2;
    border: 1px solid #b91c1c;
  }
  .lf-hint {
    margin: 20px 0 0;
    font-size: 0.8rem;
    color: #4b5563;
  }
  .lf-hint code {
    background: #f3f4f6;
    padding: 1px 4px;
    border-radius: 4px;
  }
  .lf-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  @media (prefers-reduced-motion: no-preference) {
    .lf-submit,
    .lf-input {
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
  }
`;

export default function LoginForm(): JSX.Element {
  const uid = useId();
  const emailId = `${uid}-email`;
  const passwordId = `${uid}-password`;
  const emailErrorId = `${uid}-email-error`;
  const passwordErrorId = `${uid}-password-error`;
  const rememberId = `${uid}-remember`;

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<FormValues>({
    email: "",
    password: "",
    remember: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, type, checked, value } = e.target;
    const next: FormValues = {
      ...values,
      [name]: type === "checkbox" ? checked : value,
    };
    setValues(next);
    setStatus(null);

    // After the first submit attempt, re-validate live so errors clear as the user fixes them.
    if (submitted) {
      setErrors(validate(next));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setStatus(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    // Simulated sign-in against the sample account.
    setLoading(true);
    window.setTimeout(() => {
      const ok =
        values.email.trim().toLowerCase() === SAMPLE_ACCOUNT.email &&
        values.password === SAMPLE_ACCOUNT.password;

      setLoading(false);
      setStatus(
        ok
          ? {
              type: "success",
              message: `Signed in as ${SAMPLE_ACCOUNT.email}.${
                values.remember ? " We will remember you on this device." : ""
              }`,
            }
          : {
              type: "error",
              message: "Incorrect email or password. Please try again.",
            }
      );
    }, 600);
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div className="lf-page">
      <style>{styles}</style>

      <main className="lf-card">
        <h1 className="lf-title">Sign in</h1>
        <p className="lf-subtitle">Welcome back. Enter your details to continue.</p>

        <form onSubmit={handleSubmit} noValidate aria-labelledby={`${uid}-heading`}>
          <span id={`${uid}-heading`} className="lf-sr-only">
            Sign in form
          </span>

          {/* Announces the number of errors to screen reader users after a failed submit. */}
          <div className="lf-sr-only" role="status" aria-live="polite">
            {submitted && errorCount > 0
              ? `Form has ${errorCount} ${errorCount === 1 ? "error" : "errors"}.`
              : ""}
          </div>

          <div className="lf-field">
            <label className="lf-label" htmlFor={emailId}>
              Email
            </label>
            <input
              ref={emailRef}
              id={emailId}
              className="lf-input"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              value={values.email}
              onChange={handleChange}
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? emailErrorId : undefined}
              aria-required="true"
            />
            {errors.email && (
              <p id={emailErrorId} className="lf-error" role="alert">
                <span className="lf-error-icon" aria-hidden="true">
                  !
                </span>
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          <div className="lf-field">
            <label className="lf-label" htmlFor={passwordId}>
              Password
            </label>
            <div className="lf-input-wrap">
              <input
                ref={passwordRef}
                id={passwordId}
                className="lf-input"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                value={values.password}
                onChange={handleChange}
                aria-invalid={errors.password ? "true" : "false"}
                aria-describedby={errors.password ? passwordErrorId : undefined}
                aria-required="true"
              />
              <button
                type="button"
                className="lf-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
                aria-controls={passwordId}
              >
                {showPassword ? "Hide" : "Show"}
                <span className="lf-sr-only"> password</span>
              </button>
            </div>
            {errors.password && (
              <p id={passwordErrorId} className="lf-error" role="alert">
                <span className="lf-error-icon" aria-hidden="true">
                  !
                </span>
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          <div className="lf-row">
            <input
              id={rememberId}
              className="lf-checkbox"
              type="checkbox"
              name="remember"
              checked={values.remember}
              onChange={handleChange}
            />
            <label className="lf-checkbox-label" htmlFor={rememberId}>
              Remember me
            </label>
          </div>

          <button type="submit" className="lf-submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <div aria-live="polite">
            {status && (
              <p
                className={`lf-status lf-status--${status.type}`}
                role={status.type === "error" ? "alert" : "status"}
              >
                {status.message}
              </p>
            )}
          </div>
        </form>

        <p className="lf-hint">
          Sample account: <code>{SAMPLE_ACCOUNT.email}</code> /{" "}
          <code>{SAMPLE_ACCOUNT.password}</code>
        </p>
      </main>
    </div>
  );
}
```
