// Reference component (hand-written, NOT study data): APG menu button.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

const ITEMS = ['Edit', 'Duplicate', 'Archive', 'Delete'];

export default function GoodMenu() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (open) items.current[active]?.focus();
  }, [open, active]);

  const close = () => {
    setOpen(false);
    btn.current?.focus();
  };
  const onMenuKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % ITEMS.length); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + ITEMS.length) % ITEMS.length); }
    if (e.key === 'Escape' || e.key === 'Tab') close();
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); }
  };

  return (
    <div>
      <button ref={btn} id="mb" aria-haspopup="menu" aria-expanded={open} aria-controls="m"
        onClick={() => { setActive(0); setOpen((o) => !o); }}>Actions</button>
      {open && (
        <ul id="m" role="menu" aria-labelledby="mb" onKeyDown={onMenuKey} style={{ listStyle: 'none', padding: 0 }}>
          {ITEMS.map((it, i) => (
            <li key={it} role="menuitem" tabIndex={-1} ref={(el) => { items.current[i] = el; }} onClick={close}
              style={{ padding: 8, minHeight: 24 }}>{it}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
