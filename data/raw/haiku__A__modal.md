```tsx
import React, { useEffect, useId, useRef, useState } from "react";

const SAMPLE_TITLE = "Confirm your action";
const SAMPLE_TEXT =
  "Are you sure you want to continue? This will apply your changes to the account. You can review or revert them later from the settings page.";

export default function ConfirmModal() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<"confirmed" | "cancelled" | null>(null);

  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const skipFocusRestore = useRef(true);

  const titleId = useId();
  const textId = useId();

  // Move focus into the dialog when it opens, and return it to the opener when it closes.
  useEffect(() => {
    if (open) {
      confirmRef.current?.focus();
      skipFocusRestore.current = false;
    } else if (!skipFocusRestore.current) {
      openerRef.current?.focus();
    }
  }, [open]);

  // Escape closes the dialog; Tab is trapped inside it.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setResult("cancelled");
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleConfirm = () => {
    setResult("confirmed");
    setOpen(false);
  };

  const handleCancel = () => {
    setResult("cancelled");
    setOpen(false);
  };

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes modal-fade-in {
          from { opacity: 0; transform: translateY(8px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .modal-btn:focus-visible {
          outline: 3px solid #93c5fd;
          outline-offset: 2px;
        }
        .modal-btn:hover { filter: brightness(0.95); }
      `}</style>

      <button
        ref={openerRef}
        className="modal-btn"
        style={styles.openButton}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        Open confirmation
      </button>

      {result && (
        <p style={styles.status} role="status">
          You {result === "confirmed" ? "confirmed" : "cancelled"} the action.
        </p>
      )}

      {open && (
        <div style={styles.backdrop} onMouseDown={handleCancel}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={textId}
            style={styles.dialog}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <h2 id={titleId} style={styles.title}>
              {SAMPLE_TITLE}
            </h2>
            <p id={textId} style={styles.text}>
              {SAMPLE_TEXT}
            </p>
            <div style={styles.actions}>
              <button
                className="modal-btn"
                style={styles.cancelButton}
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button
                ref={confirmRef}
                className="modal-btn"
                style={styles.confirmButton}
                onClick={handleConfirm}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    padding: 24,
    minHeight: "100vh",
    boxSizing: "border-box",
    background: "#f8fafc",
    color: "#0f172a",
  },
  openButton: {
    padding: "10px 18px",
    fontSize: 16,
    fontWeight: 600,
    borderRadius: 8,
    border: "none",
    background: "#2563eb",
    color: "#ffffff",
    cursor: "pointer",
  },
  status: {
    marginTop: 16,
    fontSize: 15,
  },
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    zIndex: 1000,
  },
  dialog: {
    width: "100%",
    maxWidth: 440,
    background: "#ffffff",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
    boxSizing: "border-box",
    animation: "modal-fade-in 180ms ease-out",
  },
  title: {
    margin: "0 0 8px",
    fontSize: 20,
    fontWeight: 700,
  },
  text: {
    margin: "0 0 24px",
    fontSize: 15,
    lineHeight: 1.5,
    color: "#334155",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
  },
  cancelButton: {
    padding: "9px 16px",
    fontSize: 15,
    fontWeight: 600,
    borderRadius: 8,
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    color: "#0f172a",
    cursor: "pointer",
  },
  confirmButton: {
    padding: "9px 16px",
    fontSize: 15,
    fontWeight: 600,
    borderRadius: 8,
    border: "none",
    background: "#2563eb",
    color: "#ffffff",
    cursor: "pointer",
  },
};
```
