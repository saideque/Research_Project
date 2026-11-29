// Reference component (hand-written, NOT study data): accessible modal following WAI-ARIA APG.
import { useEffect, useRef, useState } from 'react';

export default function GoodModal() {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current!;
    const focusables = () => [...dialog.querySelectorAll<HTMLElement>('button')];
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = focusables();
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        const next = e.shiftKey ? (i - 1 + f.length) % f.length : (i + 1) % f.length;
        f[next].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    setTimeout(() => openerRef.current?.focus(), 0);
  };

  return (
    <div>
      <button ref={openerRef} onClick={() => setOpen(true)}>Open dialog</button>
      {open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)' }}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="t" aria-describedby="d"
            style={{ background: '#fff', color: '#000', margin: '10% auto', padding: 24, maxWidth: 400 }}>
            <h2 id="t">Delete file?</h2>
            <p id="d">This action cannot be undone.</p>
            <button onClick={close}>Confirm</button>
            <button onClick={close}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
