// Reference component (hand-written, NOT study data): accessible login form.
import { useState, type FormEvent } from 'react';

export default function GoodLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Password must be at least 8 characters.';
    setErrors(next);
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2>Sign in</h2>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} />
        {errors.email && <p id="email-err" style={{ color: '#a00' }}>{errors.email}</p>}
      </div>
      <div>
        <label htmlFor="pw">Password</label>
        <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!errors.password} aria-describedby={errors.password ? 'pw-err' : undefined} />
        {errors.password && <p id="pw-err" style={{ color: '#a00' }}>{errors.password}</p>}
      </div>
      <div>
        <input id="rem" type="checkbox" />
        <label htmlFor="rem">Remember me</label>
      </div>
      <button type="submit">Sign in</button>
    </form>
  );
}
