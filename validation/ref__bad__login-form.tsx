// Reference component (hand-written, NOT study data): deliberately inaccessible login form.
// Placeholder-only fields, unlabeled checkbox, div "button", errors not linked to fields.
import { useState } from 'react';

export default function BadLogin() {
  const [err, setErr] = useState('');
  return (
    <div>
      <input type="email" placeholder="Email" />
      <input type="password" placeholder="Password" />
      <input type="checkbox" /> <span>Remember me</span>
      <div onClick={() => setErr('Fields are required')} style={{ background: '#09f', color: '#6cf', padding: 8 }}>Sign in</div>
      {err && <span style={{ color: '#f99' }}>{err}</span>}
    </div>
  );
}
