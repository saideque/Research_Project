// Reference component (hand-written, NOT study data): APG accordion with buttons + aria-expanded.
import { useState } from 'react';

const FAQ = [
  ['How do I reset my password?', 'Use the "Forgot password" link on the sign-in page.'],
  ['Can I change my email?', 'Yes, in Settings > Account.'],
  ['Is there a free plan?', 'Yes, with limited storage.'],
  ['How do I contact support?', 'Write to the support team from the Help page.'],
];

export default function GoodAccordion() {
  const [open, setOpen] = useState<number[]>([]);
  const toggle = (i: number) => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));
  return (
    <div>
      <h2>FAQ</h2>
      {FAQ.map(([q, a], i) => (
        <div key={q}>
          <h3 style={{ margin: 0 }}>
            <button id={`q${i}`} aria-expanded={open.includes(i)} aria-controls={`a${i}`} onClick={() => toggle(i)}
              style={{ minHeight: 32, width: '100%', textAlign: 'left' }}>{q}</button>
          </h3>
          <div id={`a${i}`} role="region" aria-labelledby={`q${i}`} hidden={!open.includes(i)}>
            <p>{a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
