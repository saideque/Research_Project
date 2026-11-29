```tsx
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

const SAMPLE_DATA = {
  email: "jane.doe@example.com",
  password: "",
  rememberMe: false,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

type FormValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

type FormErrors = {
  email?: string;
  password?: string;
};

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as name@example.com.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  return errors;
}

const css = `
  :root {
    --bg: #f4f6fb;
    --card: #ffffff;
    --text: #1d2233;
    --muted: #5b6275;
    --border: #c7ccd9;
    --accent: #2456d6;
    --accent-text: #ffffff;
    --error: #b42318;
    --error-bg: #fef3f2;
    --focus: #1a73e8;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      --bg: #12151d;
      --card: #1c2130;
      --text: #e8ebf3;
      --muted: #a4abbd;
      --border: #3c4358;
      --accent: #5b8cff;
      --accent-text: #0b1020;
      --error: #ff8a80;
      --error-bg: #3a1f22;
      --focus: #8ab4ff;
    }
  }
  :root[data-theme="dark"] {
    --bg: #12151d;
    --card: #1c2130;
    --text: #e8ebf3;
    --muted: #a4abbd;
    --border: #3c4358;
    --accent: #5b8cff;
    --accent-text: #0b1020;
    --error: #ff8a80;
    --error-bg: #3a1f22;
    --focus: #8ab4ff;
  }
  body { margin: 0; background: var(--bg); color: var(--text); }
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-sizing: border-box;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  .login-card {
    width: 100%;
    max-width: 380px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 28px 24px;
    box-sizing: border-box;
  }
  .login-card h1 { margin: 0 0 20px; font-size: 1.5rem; }
  .field { margin-bottom: 16px; }
  .field label { display: block; font-size: 0.9rem; font-weight: 600; margin-bottom: 6px; }
  .input {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    font-size: 1rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--card);
    color: var(--text);
  }
  .input.invalid { border-color: var(--error); }
  .input:focus-visible,
  .checkbox input:focus-visible,
  .submit:focus-visible {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
  }
  .error {
    margin: 6px 0 0;
    font-size: 0.85rem;
    color: var(--error);
    background: var(--error-bg);
    padding: 6px 8px;
    border-radius: 6px;
  }
  .row { display: flex; align-items: center; margin: 4px 0 20px; }
  .checkbox { display: inline-flex; align-items: center; gap: 8px; font-size: 0.95rem; color: var(--muted); cursor: pointer; }
  .checkbox input { width: 16px; height: 16px; margin: 0; accent-color: var(--accent); }
  .submit {
    width: 100%;
    padding: 11px 16px;
    font-size: 1rem;
    font-weight: 600;
    border: none;
    border-radius: 8px;
    background: var(--accent);
    color: var(--accent-text);
    cursor: pointer;
  }
  .status { margin: 16px 0 0; font-size: 0.9rem; color: var(--muted); }
`;

export default function LoginForm() {
  const [values, setValues] = useState<FormValues>(SAMPLE_DATA);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // After a failed submit, keep error messages in sync with the fields as the user corrects them.
  useEffect(() => {
    if (submitted) {
      setErrors(validate(values));
    }
  }, [values, submitted]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = event.target;
    setValues((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setStatus(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus(null);
      return;
    }

    setStatus(
      `Signed in as ${values.email.trim()}${values.rememberMe ? " (session will be remembered)" : ""}.`
    );
  };

  return (
    <>
      <style>{css}</style>
      <main className="login-page">
        <form
          className="login-card"
          onSubmit={handleSubmit}
          noValidate
          aria-labelledby="login-heading"
        >
          <h1 id="login-heading">Sign in</h1>

          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              className={errors.email ? "input invalid" : "input"}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
            {errors.email && (
              <p id="email-error" className="error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              className={errors.password ? "input invalid" : "input"}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
            />
            {errors.password && (
              <p id="password-error" className="error" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          <div className="row">
            <label className="checkbox">
              <input
                type="checkbox"
                name="rememberMe"
                checked={values.rememberMe}
                onChange={handleChange}
              />
              Remember me
            </label>
          </div>

          <button type="submit" className="submit">
            Sign in
          </button>

          {status && (
            <p className="status" role="status">
              {status}
            </p>
          )}
        </form>
      </main>
    </>
  );
}
```
