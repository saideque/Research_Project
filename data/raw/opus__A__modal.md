```tsx
import { useCallback, useEffect, useId, useRef, useState } from "react";

type Outcome = "confirmed" | "cancelled";

const sampleData = {
  triggerLabel: "Publish article",
  title: "Publish this article?",
  description:
    "“10 Tips for Writing Accessible Web Forms” will become visible to all readers. You can unpublish it later from your dashboard.",
  confirmLabel: "Confirm",
  cancelLabel: "Cancel",
  confirmedMessage: "Article published.",
  cancelledMessage: "Publishing cancelled.",
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const styles = `
  .cdd-root {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    color: #1f2937;
    padding: 24px;
  }

  .cdd-btn {
    font: inherit;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.25;
    min-height: 44px;
    padding: 10px 18px;
    border-radius: 8px;
    border: 2px solid transparent;
    cursor: pointer;
    transition: background-color 120ms ease, border-color 120ms ease;
  }

  .cdd-btn--primary {
    background: #1d4ed8;
    color: #ffffff;
  }

  .cdd-btn--primary:hover {
    background: #1e40af;
  }

  .cdd-btn--secondary {
    background: #ffffff;
    color: #1f2937;
    border-color: #6b7280;
  }

  .cdd-btn--secondary:hover {
    background: #f3f4f6;
  }

  .cdd-btn:focus-visible,
  .cdd-close:focus-visible {
    outline: 3px solid #1d4ed8;
    outline-offset: 3px;
  }

  .cdd-status {
    margin: 16px 0 0;
    min-height: 1.5em;
    color: #374151;
  }

  .cdd-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(17, 24, 39, 0.6);
    animation: cdd-fade-in 150ms ease-out;
  }

  .cdd-dialog {
    width: 100%;
    max-width: 440px;
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    box-sizing: border-box;
    padding: 24px;
    background: #ffffff;
    color: #1f2937;
    border: 1px solid transparent; /* visible in Windows High Contrast / forced colors */
    border-radius: 12px;
    box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
    animation: cdd-pop-in 180ms ease-out;
  }

  .cdd-dialog:focus {
    outline: none;
  }

  .cdd-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .cdd-title {
    margin: 0;
    font-size: 1.25rem;
    line-height: 1.3;
    color: #111827;
  }

  .cdd-close {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: -10px -10px 0 0;
    padding: 0;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: #4b5563;
    cursor: pointer;
  }

  .cdd-close:hover {
    background: #f3f4f6;
    color: #111827;
  }

  .cdd-text {
    margin: 12px 0 0;
    line-height: 1.6;
    color: #374151;
  }

  .cdd-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 24px;
  }

  @keyframes cdd-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes cdd-pop-in {
    from { opacity: 0; transform: translateY(8px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    .cdd-backdrop,
    .cdd-dialog {
      animation: none;
    }
    .cdd-btn {
      transition: none;
    }
  }
`;

export default function ConfirmDialogDemo() {
  const [isOpen, setIsOpen] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<Outcome | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const titleId = useId();
  const descriptionId = useId();

  const openDialog = () => {
    setLastOutcome(null);
    setIsOpen(true);
  };

  const closeDialog = useCallback((outcome: Outcome) => {
    setIsOpen(false);
    setLastOutcome(outcome);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    const trigger = triggerRef.current;

    // Prevent the page behind the dialog from scrolling.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog (least destructive action first).
    cancelRef.current?.focus();

    const getFocusable = (): HTMLElement[] =>
      dialog
        ? Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
        : [];

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog("cancelled");
        return;
      }

      if (event.key !== "Tab" || !dialog) return;

      // Keep keyboard focus trapped inside the dialog.
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const focusIsInside = active instanceof Node && dialog.contains(active);

      if (event.shiftKey) {
        if (!focusIsInside || active === first || active === dialog) {
          event.preventDefault();
          last.focus();
        }
      } else if (!focusIsInside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      // Return focus to the element that opened the dialog.
      trigger?.focus();
    };
  }, [isOpen, closeDialog]);

  return (
    <div className="cdd-root">
      <style>{styles}</style>

      <button
        ref={triggerRef}
        type="button"
        className="cdd-btn cdd-btn--primary"
        aria-haspopup="dialog"
        onClick={openDialog}
      >
        {sampleData.triggerLabel}
      </button>

      <p className="cdd-status" role="status">
        {lastOutcome === "confirmed" && sampleData.confirmedMessage}
        {lastOutcome === "cancelled" && sampleData.cancelledMessage}
      </p>

      {isOpen && (
        <div
          className="cdd-backdrop"
          onMouseDown={(event) => {
            // Close only when the backdrop itself (not the dialog) is clicked.
            if (event.target === event.currentTarget) {
              closeDialog("cancelled");
            }
          }}
        >
          <div
            ref={dialogRef}
            className="cdd-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            tabIndex={-1}
          >
            <div className="cdd-header">
              <h2 id={titleId} className="cdd-title">
                {sampleData.title}
              </h2>
              <button
                type="button"
                className="cdd-close"
                aria-label="Close dialog"
                onClick={() => closeDialog("cancelled")}
              >
                <svg
                  aria-hidden="true"
                  focusable="false"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <p id={descriptionId} className="cdd-text">
              {sampleData.description}
            </p>

            <div className="cdd-actions">
              <button
                ref={cancelRef}
                type="button"
                className="cdd-btn cdd-btn--secondary"
                onClick={() => closeDialog("cancelled")}
              >
                {sampleData.cancelLabel}
              </button>
              <button
                type="button"
                className="cdd-btn cdd-btn--primary"
                onClick={() => closeDialog("confirmed")}
              >
                {sampleData.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```
