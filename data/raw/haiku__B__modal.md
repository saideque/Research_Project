```tsx
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

const SAMPLE = {
  buttonLabel: "Delete project",
  title: "Delete this project?",
  description:
    "Deleting this project removes all of its files and history. This action cannot be undone. Choose Confirm to delete the project, or Cancel to keep it.",
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const CSS = `
.ad-root { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1a1a1a; background: #ffffff; padding: 24px; min-height: 100vh; box-sizing: border-box; }
.ad-root h1 { font-size: 1.5rem; margin: 0 0 16px; }
.ad-btn { font: inherit; font-weight: 600; min-height: 44px; min-width: 44px; padding: 10px 18px; border-radius: 6px; cursor: pointer; border: 2px solid transparent; }
.ad-btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.ad-btn-primary { background: #1d4ed8; color: #ffffff; }
.ad-btn-primary:hover { background: #1e40af; }
.ad-btn-danger { background: #b91c1c; color: #ffffff; }
.ad-btn-danger:hover { background: #991b1b; }
.ad-btn-secondary { background: #ffffff; color: #1a1a1a; border-color: #6b6b6b; }
.ad-btn-secondary:hover { background: #f3f4f6; }
.ad-status { margin-top: 16px; min-height: 1.5em; }
.ad-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1000; }
.ad-dialog { background: #ffffff; color: #1a1a1a; border-radius: 10px; max-width: 480px; width: 100%; padding: 24px; box-sizing: border-box; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3); }
.ad-dialog:focus { outline: none; }
.ad-dialog h2 { margin: 0 0 12px; font-size: 1.25rem; }
.ad-dialog p { margin: 0 0 20px; line-height: 1.5; }
.ad-actions { display: flex; gap: 12px; justify-content: flex-end; flex-wrap: wrap; }
@media (forced-colors: active) {
  .ad-btn, .ad-dialog { border: 2px solid ButtonText; }
}
`;

export default function ConfirmDialogDemo() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");

  const pageRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  const titleId = useId();
  const descId = useId();

  // Make the page behind the dialog inert and hidden from assistive technology while open.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    if (open) {
      page.setAttribute("inert", "");
      page.setAttribute("aria-hidden", "true");
    } else {
      page.removeAttribute("inert");
      page.removeAttribute("aria-hidden");
    }
  }, [open]);

  // Move focus into the dialog (least destructive action) on open; return it to the trigger on close.
  useEffect(() => {
    if (open) {
      cancelRef.current?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  const closeDialog = useCallback((result: "confirmed" | "cancelled") => {
    restoreFocusRef.current = true;
    setOpen(false);
    setStatus(
      result === "confirmed"
        ? "Deletion confirmed."
        : "Deletion cancelled. Project kept."
    );
  }, []);

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeDialog("cancelled");
      return;
    }
    if (e.key === "Tab") {
      const nodes = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <>
      <style>{CSS}</style>

      <div ref={pageRef} className="ad-root">
        <h1>Account settings</h1>
        <button
          ref={triggerRef}
          type="button"
          className="ad-btn ad-btn-primary"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          {SAMPLE.buttonLabel}
        </button>
        <p className="ad-status" role="status">
          {status}
        </p>
      </div>

      {open && (
        <div className="ad-overlay">
          <div
            ref={dialogRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            tabIndex={-1}
            className="ad-dialog"
            onKeyDown={handleDialogKeyDown}
          >
            <h2 id={titleId}>{SAMPLE.title}</h2>
            <p id={descId}>{SAMPLE.description}</p>
            <div className="ad-actions">
              <button
                ref={cancelRef}
                type="button"
                className="ad-btn ad-btn-secondary"
                onClick={() => closeDialog("cancelled")}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ad-btn ad-btn-danger"
                onClick={() => closeDialog("confirmed")}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
```
