```tsx
import React, { useEffect, useId, useRef, useState } from "react";

const SAMPLE_ACCOUNT = {
  email: "jane.doe@example.com",
  password: "CorrectHorse42!",
};

type Field = "email" | "password";

interface FormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

type FieldErrors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const email = values.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter an email address in the format name@example.com.";
  }
  if (!values.password) {
    errors.password = "Enter your password.";
  }
  return errors;
}

const CSS = `
.lf-card{box-sizing:border-box;position:relative;max-width:24rem;margin:2rem auto;padding:1.5rem;border:1px solid #767676;border-radius:8px;background:#ffffff;color:#1a1a1a;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:1rem;line-height:1.5}
.lf-card *,.lf-card *::before,.lf-card *::after{box-sizing:border-box}
.lf-title{margin:0 0 .25rem;font-size:1.5rem}
.lf-intro{margin:0 0 1rem;color:#4a4a4a;font-size:.875rem}
.lf-field{margin-bottom:1rem}
.lf-label{display:block;font-weight:600;margin-bottom:.25rem}
.lf-input{display:block;width:100%;min-height:44px;padding:.5rem .75rem;border:2px solid #767676;border-radius:4px;background:#ffffff;color:#1a1a1a;font:inherit}
.lf-input[aria-invalid="true"]{border-color:#b00020}
.lf-help{display:block;margin-top:.25rem;color:#4a4a4a;font-size:.875rem}
.lf-error{margin:.25rem 0 0;color:#b00020;font-size:.875rem;font-weight:600}
.lf-check{display:flex;align-items:center;gap:.5rem;min-height:24px;margin:0 0 1.25rem;cursor:pointer}
.lf-check input{width:24px;height:24px;margin:0;flex:0 0 auto;accent-color:#1a56db}
.lf-btn{display:block;width:100%;min-height:44px;padding:.5rem 1rem;border:0;border-radius:4px;background:#1a56db;color:#ffffff;font:inherit;font-weight:600;cursor:pointer}
.lf-btn:hover{background:#1747b8}
.lf-input:focus-visible,.lf-btn:focus-visible,.lf-check input:focus-visible,.lf-link:focus-visible,.lf-summary:focus-visible{outline:3px solid #1a56db;outline-offset:2px}
.lf-summary{margin:0 0 1rem;padding:.75rem 1rem;border:2px solid #b00020;border-radius:4px;background:#fdecee;color:#1a1a1a}
.lf-summary p{margin:0;font-weight:600}
.lf-summary ul{margin:.5rem 0 0;padding-left:1.25rem}
.lf-link{padding:0;border:0;background:none;color:#8b0018;font:inherit;text-decoration:underline;cursor:pointer;min-height:24px}
.lf-status{margin:1rem 0 0;padding:.75rem 1rem;border:2px solid #1b5e20;border-radius:4px;color:#1b5e20;font-weight:600}
.lf-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
`;

export default function LoginForm() {
  const uid = useId();
  const id = {
    title: `${uid}-title`,
    summary: `${uid}-summary`,
    email: `${uid}-email`,
    emailHelp: `${uid}-email-help`,
    emailError: `${uid}-email-error`,
    password: `${uid}-password`,
    passwordHelp: `${uid}-password-help`,
    passwordError: `${uid}-password-error`,
    remember: `${uid}-remember`,
  };

  const [values, setValues] = useState<FormValues>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const errorCount = Object.keys(errors).length + (serverError ? 1 : 0);

  // After a failed submit, move focus to the error summary so screen-reader
  // users hear the problems immediately. The summary is not a live region,
  // so typing corrections does not produce repeated announcements.
  useEffect(() => {
    if (submitCount > 0 && errorCount > 0) {
      summaryRef.current?.focus();
    }
  }, [submitCount]);

  const focusField = (field: Field) => {
    (field === "email" ? emailRef : passwordRef).current?.focus();
  };

  const updateValues = (patch: Partial<FormValues>) => {
    const next = { ...values, ...patch };
    setValues(next);
    setSuccess("");
    setServerError("");
    if (hasSubmitted) {
      setErrors(validate(next));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setHasSubmitted(true);
    setSuccess("");
    setServerError("");
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setSubmitCount((n) => n + 1);
      return;
    }

    const matches =
      values.email.trim().toLowerCase() === SAMPLE_ACCOUNT.email &&
      values.password === SAMPLE_ACCOUNT.password;

    if (!matches) {
      setServerError(
        "The email address or password is not correct. Check both fields and try again."
      );
      setSubmitCount((n) => n + 1);
      return;
    }

    setSuccess(
      `Signed in as ${values.email.trim()}.` +
        (values.rememberMe ? " This device will be remembered." : "")
    );
  };

  const emailDescribedBy = [id.emailHelp, errors.email ? id.emailError : ""]
    .filter(Boolean)
    .join(" ");
  const passwordDescribedBy = [id.passwordHelp, errors.password ? id.passwordError : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <section className="lf-card" aria-labelledby={id.title}>
      <style>{CSS}</style>

      <h1 id={id.title} className="lf-title">
        Sign in
      </h1>
      <p className="lf-intro">Email and password are required.</p>

      {errorCount > 0 && (
        <div
          ref={summaryRef}
          id={id.summary}
          tabIndex={-1}
          className="lf-summary"
        >
          <p>
            {errorCount === 1
              ? "There is 1 problem with your sign-in:"
              : `There are ${errorCount} problems with your sign-in:`}
          </p>
          <ul>
            {errors.email && (
              <li>
                <button
                  type="button"
                  className="lf-link"
                  onClick={() => focusField("email")}
                >
                  {errors.email}
                </button>
              </li>
            )}
            {errors.password && (
              <li>
                <button
                  type="button"
                  className="lf-link"
                  onClick={() => focusField("password")}
                >
                  {errors.password}
                </button>
              </li>
            )}
            {serverError && <li>{serverError}</li>}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="lf-field">
          <label htmlFor={id.email} className="lf-label">
            Email address
          </label>
          <input
            id={id.email}
            ref={emailRef}
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            spellCheck={false}
            required
            aria-required="true"
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={emailDescribedBy}
            className="lf-input"
            value={values.email}
            onChange={(e) => updateValues({ email: e.target.value })}
          />
          <span id={id.emailHelp} className="lf-help">
            Use the email address linked to your account.
          </span>
          {errors.email && (
            <p id={id.emailError} className="lf-error">
              <span className="lf-sr">Error: </span>
              {errors.email}
            </p>
          )}
        </div>

        <div className="lf-field">
          <label htmlFor={id.password} className="lf-label">
            Password
          </label>
          <input
            id={id.password}
            ref={passwordRef}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-required="true"
            aria-invalid={errors.password ? "true" : "false"}
            aria-describedby={passwordDescribedBy}
            className="lf-input"
            value={values.password}
            onChange={(e) => updateValues({ password: e.target.value })}
          />
          <span id={id.passwordHelp} className="lf-help">
            Passwords are case-sensitive.
          </span>
          {errors.password && (
            <p id={id.passwordError} className="lf-error">
              <span className="lf-sr">Error: </span>
              {errors.password}
            </p>
          )}
        </div>

        <label htmlFor={id.remember} className="lf-check">
          <input
            id={id.remember}
            name="rememberMe"
            type="checkbox"
            checked={values.rememberMe}
            onChange={(e) => updateValues({ rememberMe: e.target.checked })}
          />
          <span>Remember me on this device</span>
        </label>

        <button type="submit" className="lf-btn">
          Sign in
        </button>
      </form>

      <div role="status" aria-live="polite">
        {success && <p className="lf-status">{success}</p>}
      </div>
    </section>
  );
}
```
