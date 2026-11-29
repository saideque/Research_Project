```tsx
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

const SAMPLE = {
  triggerLabel: "Delete project",
  title: "Delete this project?",
  body:
    "This will permanently remove the project and all of its files. You cannot undo this action.",
  confirmLabel: "Confirm",
  cancelLabel: "Cancel",
  closeLabel: "Close dialog",
  confirmedMessage: "Action confirmed. The project was deleted.",
  cancelledMessage: "",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const css = `
.mdl-root { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1a1a1a; padding: 16px; }
.mdl-btn {
  min-height: 44px; min-width: 44px; padding: 10px 18px; font: inherit; font-weight: 600;
  border-radius: 6px; border: 2px solid #1d4ed8; cursor: pointer; background: #1d4ed8; color: #ffffff;
}
.mdl-btn:hover { background: #1e40af; border-color: #1e40af; }
.mdl-btn--secondary { background: #ffffff; color: #1d4ed8; }
.mdl-btn--secondary:hover { background: #eff6ff; color: #1e40af; }
.mdl-btn:focus-visible, .mdl-close:focus-visible {
  outline: 3px solid #111827; outline-offset: 2px; box-shadow: 0 0 0 5px #ffffff;
}
.mdl-overlay {
  position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6); display: flex;
  align-items: center; justify-content: center; padding: 16px; z-index: 1000;
}
.mdl-dialog {
  position: relative; background: #ffffff; color: #1a1a1a; width: 100%; max-width: 480px;
  max-height: calc(100vh - 32px); overflow-y: auto; border-radius: 10px; padding: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4); border: 1px solid #6b7280;
}
.mdl-title { margin: 0 44px 12px 0; font-size: 1.375rem; line-height: 1.3; }
.mdl-text { margin: 0 0 24px; line-height: 1.5; font-size: 1rem; }
.mdl-actions { display: flex; flex-wrap: wrap; gap: 12px; justify-content: flex-end; }
.mdl-close {
  position: absolute; top: 12px; right: 12px; width: 44px; height: 44px; display: inline-flex;
  align-items: center; justify-content: center; background: transparent; color: #1a1a1a;
  border: 2px solid transparent; border-radius: 6px; font-size: 1.5rem; line-height: 1; cursor: pointer;
}
.mdl-close:hover { background: #e5e7eb; }
.mdl-status { margin: 16px 0 0; min-height: 1.5em; font-weight: 600; color: #166534; }
@media (prefers-reduced-motion: no-preference) {
  .mdl-overlay { animation: mdl-fade 150ms ease-out; }
  @keyframes mdl-fade { from { opacity: 0; } to { opacity: 1; } }
}
@media (forced-colors: active) {
  .mdl-btn, .mdl-close { border: 2px solid ButtonText; }
  .mdl-dialog { border: 2px solid CanvasText; }
}
`;

export default function ModalDialogDemo(): JSX.Element {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");

  const triggerRef = useRef<HTMLButtonElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  const close = useCallback(() => setOpen(false), []);

  const handleConfirm = () => {
    setStatus(SAMPLE.confirmedMessage);
    close();
  };

  const handleCancel = () => {
    setStatus(SAMPLE.cancelledMessage);
    close();
  };

  // Manage focus, background inertness, scroll lock, and focus restoration.
  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const page = pageRef.current;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    page?.setAttribute("inert", "");
    page?.setAttribute("aria-hidden", "true");

    // Move focus into the dialog; Cancel is the least destructive action.
    cancelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      if (event.key === "Escape") {
        event.preventDefault();
        setStatus(SAMPLE.cancelledMessage);
        setOpen(false);
        return;
      }

      if (event.key === "Tab") {
        const items = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (items.length === 0) {
          event.preventDefault();
          dialog.focus();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement as HTMLElement | null;
        const inside = active ? dialog.contains(active) : false;

        if (event.shiftKey && (active === first || !inside)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !inside)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    // Safety net: if focus ever escapes, bring it back.
    const onFocusIn = (event: FocusEvent) => {
      const dialog = dialogRef.current;
      if (dialog && event.target instanceof Node && !dialog.contains(event.target)) {
        cancelRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      document.body.style.overflow = previousOverflow;
      page?.removeAttribute("inert");
      page?.removeAttribute("aria-hidden");
      // Return focus to the control that opened the dialog.
      trigger?.focus();
    };
  }, [open]);

  return (
    <div className="mdl-root">
      <style>{css}</style>

      <div ref={pageRef}>
        <h1 style={{ fontSize: "1.5rem", margin: "0 0 12px" }}>Project settings</h1>
        <button
          ref={triggerRef}
          type="button"
          className="mdl-btn"
          aria-haspopup="dialog"
          onClick={() => {
            setStatus("");
            setOpen(true);
          }}
        >
          {SAMPLE.triggerLabel}
        </button>
      </div>

      {/* Live region lives outside the inert area so results are announced. */}
      <p className="mdl-status" role="status" aria-live="polite">
        {status}
      </p>

      {open && (
        <div
          className="mdl-overlay"
          onMouseDown={(e) => {
            // Close only when the backdrop itself is pressed.
            if (e.target === e.currentTarget) {
              setStatus(SAMPLE.cancelledMessage);
              close();
            }
          }}
        >
          <div
            ref={dialogRef}
            className="mdl-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            tabIndex={-1}
          >
            <button
              type="button"
              className="mdl-close"
              aria-label={SAMPLE.closeLabel}
              onClick={handleCancel}
            >
              <span aria-hidden="true">&times;</span>
            </button>

            <h2 id={titleId} className="mdl-title">
              {SAMPLE.title}
            </h2>
            <p id={descId} className="mdl-text">
              {SAMPLE.body}
            </p>

            <div className="mdl-actions">
              <button
                ref={cancelRef}
                type="button"
                className="mdl-btn mdl-btn--secondary"
                onClick={handleCancel}
              >
                {SAMPLE.cancelLabel}
              </button>
              <button type="button" className="mdl-btn" onClick={handleConfirm}>
                {SAMPLE.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```
