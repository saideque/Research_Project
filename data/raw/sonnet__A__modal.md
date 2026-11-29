```tsx
import React, { useEffect, useRef, useState } from "react";

const SAMPLE_DATA = {
  buttonLabel: "Open dialog",
  title: "Confirm your action",
  text: "You are about to apply the selected changes. Please confirm that you want to continue, or cancel to go back without making any changes.",
  confirmLabel: "Confirm",
  cancelLabel: "Cancel",
};

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function ModalDialog() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const close = () => setOpen(false);

  const handleConfirm = () => {
    setResult("Action confirmed.");
    close();
  };

  const handleCancel = () => {
    setResult("Action cancelled.");
    close();
  };

  // Focus management: move focus into dialog on open, restore on close.
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    cancelRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      setResult("Dialog closed.");
      close();
      return;
    }
    if (e.key === "Tab" && dialogRef.current) {
      const items = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div className="md-root">
      <style>{`
        .md-root {
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          padding: 24px;
          color: #1a1a1a;
        }
        .md-btn {
          font: inherit;
          font-size: 1rem;
          padding: 10px 18px;
          border-radius: 6px;
          border: 2px solid transparent;
          cursor: pointer;
          min-height: 44px;
        }
        .md-btn:focus-visible {
          outline: 3px solid #1a56db;
          outline-offset: 2px;
        }
        .md-btn-primary {
          background: #1a56db;
          color: #ffffff;
        }
        .md-btn-primary:hover { background: #1647b8; }
        .md-btn-secondary {
          background: #ffffff;
          color: #1a1a1a;
          border-color: #595959;
        }
        .md-btn-secondary:hover { background: #f0f0f0; }
        .md-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          z-index: 1000;
        }
        .md-dialog {
          position: relative;
          background: #ffffff;
          color: #1a1a1a;
          width: 100%;
          max-width: 440px;
          border-radius: 10px;
          padding: 24px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.35);
        }
        .md-title {
          margin: 0 32px 12px 0;
          font-size: 1.35rem;
        }
        .md-text {
          margin: 0 0 24px;
          line-height: 1.5;
        }
        .md-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          flex-wrap: wrap;
        }
        .md-close {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 44px;
          height: 44px;
          font-size: 1.5rem;
          line-height: 1;
          background: transparent;
          border: 2px solid transparent;
          border-radius: 6px;
          color: #1a1a1a;
          cursor: pointer;
        }
        .md-close:hover { background: #f0f0f0; }
        .md-close:focus-visible {
          outline: 3px solid #1a56db;
          outline-offset: 2px;
        }
        .md-status {
          margin-top: 16px;
          font-size: 0.95rem;
        }
        @media (prefers-reduced-motion: no-preference) {
          .md-dialog { animation: md-pop 150ms ease-out; }
          @keyframes md-pop {
            from { opacity: 0; transform: scale(0.96); }
            to { opacity: 1; transform: scale(1); }
          }
        }
      `}</style>

      <button
        ref={triggerRef}
        type="button"
        className="md-btn md-btn-primary"
        aria-haspopup="dialog"
        onClick={() => {
          setResult("");
          setOpen(true);
        }}
      >
        {SAMPLE_DATA.buttonLabel}
      </button>

      <p className="md-status" role="status" aria-live="polite">
        {result}
      </p>

      {open && (
        <div
          className="md-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setResult("Dialog closed.");
              close();
            }
          }}
        >
          <div
            ref={dialogRef}
            className="md-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="md-title"
            aria-describedby="md-text"
            onKeyDown={onKeyDown}
          >
            <button
              type="button"
              className="md-close"
              aria-label="Close dialog"
              onClick={() => {
                setResult("Dialog closed.");
                close();
              }}
            >
              <span aria-hidden="true">&times;</span>
            </button>
            <h2 id="md-title" className="md-title">
              {SAMPLE_DATA.title}
            </h2>
            <p id="md-text" className="md-text">
              {SAMPLE_DATA.text}
            </p>
            <div className="md-actions">
              <button
                ref={cancelRef}
                type="button"
                className="md-btn md-btn-secondary"
                onClick={handleCancel}
              >
                {SAMPLE_DATA.cancelLabel}
              </button>
              <button
                type="button"
                className="md-btn md-btn-primary"
                onClick={handleConfirm}
              >
                {SAMPLE_DATA.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```
