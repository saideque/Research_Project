// Reference component (hand-written, NOT study data): APG tabs with automatic activation.
import { useRef, useState, type KeyboardEvent } from 'react';

const TABS = [
  { id: 'profile', label: 'Profile', body: 'Your public profile information.' },
  { id: 'settings', label: 'Settings', body: 'Notification and privacy settings.' },
  { id: 'billing', label: 'Billing', body: 'Invoices and payment methods.' },
];

export default function GoodTabs() {
  const [sel, setSel] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (i: number) => { setSel(i); refs.current[i]?.focus(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') move((sel + 1) % TABS.length);
    if (e.key === 'ArrowLeft') move((sel - 1 + TABS.length) % TABS.length);
  };
  return (
    <div>
      <div role="tablist" aria-label="Account" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={i === sel} aria-controls={`panel-${t.id}`}
            tabIndex={i === sel ? 0 : -1} ref={(el) => { refs.current[i] = el; }} onClick={() => setSel(i)}
            style={{ minHeight: 32, padding: '4px 12px' }}>{t.label}</button>
        ))}
      </div>
      {TABS.map((t, i) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={i !== sel} tabIndex={0}>
          <p>{t.body}</p>
        </div>
      ))}
    </div>
  );
}
