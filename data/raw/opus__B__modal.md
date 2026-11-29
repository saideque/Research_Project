```tsx
import * as React from 'react';

type Outcome = 'confirmed' | 'cancelled';

/** Built-in sample content so the component works without any props. */
const SAMPLE_CONTENT = {
  triggerLabel: 'Publish article',
  title: 'Publish this article?',
  description:
    'Your article "Designing for Everyone" will become visible to all readers right away. You can unpublish it at any time from your dashboard.',
  confirmLabel: 'Confirm',
  cancelLabel: 'Cancel',
  confirmedMessage: 'Your article "Designing for Everyone" has been published.',
  cancelledMessage: 'Publishing cancelled. Your article is still a draft.',
} as const;

/** Delay so the status message is announced after focus has returned to the trigger. */
const ANNOUNCEMENT_DELAY_MS = 150;

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      element.getAttribute('tabindex') !== '-1' && !element.closest('[hidden], [inert]'),
  );
}

/*
 * Colour pairs (WCAG 1.4.3 / 1.4.11):
 *   Light: #111827 on #ffffff 17.7:1, #374151 on #ffffff 10.3:1, #ffffff on #1d4ed8 6.7:1,
 *          #ffffff on #1e40af 8.7:1, button border #6b7280 on #ffffff 4.8:1, focus ring #1d4ed8 6.7:1.
 *   Dark:  #f9fafb on #111827 16.9:1, #d1d5db on #111827 11.9:1, #111827 on #93c5fd 9.4:1,
 *          button border #9ca3af on #111827 6.8:1, focus ring #93c5fd 9.4:1.
 */
const STYLES = `
.cdd-root {
  --cdd-surface: #ffffff;
  --cdd-text: #111827;
  --cdd-text-muted: #374151;
  --cdd-control-border: #6b7280;
  --cdd-divider: #d1d5db;
  --cdd-primary: #1d4ed8;
  --cdd-primary-hover: #1e40af;
  --cdd-on-primary: #ffffff;
  --cdd-secondary-hover: #f3f4f6;
  --cdd-focus: #1d4ed8;
  color-scheme: light;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
  line-height: 1.5;
  color: var(--cdd-text);
  background: var(--cdd-surface);
  padding: 1.5rem;
}

@media (prefers-color-scheme: dark) {
  .cdd-root {
    --cdd-surface: #111827;
    --cdd-text: #f9fafb;
    --cdd-text-muted: #d1d5db;
    --cdd-control-border: #9ca3af;
    --cdd-divider: #374151;
    --cdd-primary: #93c5fd;
    --cdd-primary-hover: #bfdbfe;
    --cdd-on-primary: #111827;
    --cdd-secondary-hover: #1f2937;
    --cdd-focus: #93c5fd;
    color-scheme: dark;
  }
}

.cdd-button {
  box-sizing: border-box;
  min-width: 44px;
  min-height: 44px;
  padding: 0.5rem 1.25rem;
  border: 2px solid transparent;
  border-radius: 0.5rem;
  font: inherit;
  font-weight: 600;
  line-height: 1.25;
  cursor: pointer;
}

.cdd-button--primary {
  background: var(--cdd-primary);
  border-color: var(--cdd-primary);
  color: var(--cdd-on-primary);
}

.cdd-button--primary:hover {
  background: var(--cdd-primary-hover);
  border-color: var(--cdd-primary-hover);
}

.cdd-button--secondary {
  background: var(--cdd-surface);
  border-color: var(--cdd-control-border);
  color: var(--cdd-text);
}

.cdd-button--secondary:hover {
  background: var(--cdd-secondary-hover);
}

.cdd-button:focus-visible {
  outline: 3px solid var(--cdd-focus);
  outline-offset: 2px;
}

.cdd-status {
  margin: 1rem 0 0;
  min-height: 1.5em;
}

/* Never set display on the dialog itself: the UA hides a closed dialog with display: none. */
.cdd-dialog {
  box-sizing: border-box;
  width: min(32rem, calc(100% - 2rem));
  max-width: calc(100% - 2rem);
  max-height: calc(100% - 2rem);
  margin: auto;
  padding: 0;
  overflow: auto;
  border: 1px solid var(--cdd-divider);
  border-radius: 0.75rem;
  background: var(--cdd-surface);
  color: var(--cdd-text);
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.3);
}

.cdd-dialog::backdrop {
  background: rgba(17, 24, 39, 0.6);
}

@media (prefers-color-scheme: dark) {
  .cdd-dialog::backdrop {
    background: rgba(0, 0, 0, 0.75);
  }
}

.cdd-dialog__content {
  padding: 1.5rem;
  overflow-wrap: anywhere;
}

.cdd-dialog__title {
  margin: 0 0 0.75rem;
  font-size: 1.25rem;
  line-height: 1.3;
}

.cdd-dialog__text {
  margin: 0 0 1.5rem;
  color: var(--cdd-text-muted);
}

.cdd-dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}

@media (prefers-reduced-motion: no-preference) {
  .cdd-dialog[open] {
    animation: cdd-dialog-in 160ms ease-out;
  }
  .cdd-dialog[open]::backdrop {
    animation: cdd-backdrop-in 160ms ease-out;
  }
}

@keyframes cdd-dialog-in {
  from { opacity: 0; transform: translateY(0.5rem) scale(0.98); }
  to { opacity: 1; transform: none; }
}

@keyframes cdd-backdrop-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (forced-colors: active) {
  .cdd-button:focus-visible {
    outline-color: Highlight;
  }
  .cdd-dialog {
    border-color: CanvasText;
  }
}
`;

export default function ConfirmDialogDemo() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState('');

  const baseId = React.useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const cancelButtonRef = React.useRef<HTMLButtonElement>(null);

  /** Whether the dialog is currently shown in the DOM (kept in sync with `isOpen`). */
  const isShownRef = React.useRef(false);
  const pendingOutcomeRef = React.useRef<Outcome | null>(null);
  const savedBodyOverflowRef = React.useRef<string | null>(null);
  const announceTimerRef = React.useRef<number | undefined>(undefined);
  const pressStartedOnBackdropRef = React.useRef(false);

  const openDialog = React.useCallback(() => {
    // Clear the previous message so an identical message is announced again next time.
    window.clearTimeout(announceTimerRef.current);
    setAnnouncement('');
    pendingOutcomeRef.current = null;
    setIsOpen(true);
  }, []);

  const closeDialog = React.useCallback((outcome: Outcome) => {
    pendingOutcomeRef.current = outcome;
    setIsOpen(false);
  }, []);

  // Show or hide the native <dialog>, manage initial focus, focus return and scroll locking.
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !isShownRef.current) {
      isShownRef.current = true;

      if (!dialog.open) {
        try {
          // showModal() puts the dialog in the top layer and makes the rest of the page inert.
          dialog.showModal();
        } catch {
          dialog.setAttribute('open', '');
        }
      }

      if (savedBodyOverflowRef.current === null) {
        savedBodyOverflowRef.current = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }

      // Initial focus goes to the least destructive action.
      cancelButtonRef.current?.focus();
      return;
    }

    if (!isOpen && isShownRef.current) {
      isShownRef.current = false;

      if (dialog.open || dialog.hasAttribute('open')) {
        try {
          dialog.close();
        } catch {
          dialog.removeAttribute('open');
        }
      }

      if (savedBodyOverflowRef.current !== null) {
        document.body.style.overflow = savedBodyOverflowRef.current;
        savedBodyOverflowRef.current = null;
      }

      // Return focus to the element that opened the dialog.
      triggerRef.current?.focus();

      const outcome = pendingOutcomeRef.current;
      pendingOutcomeRef.current = null;
      if (outcome) {
        const message =
          outcome === 'confirmed'
            ? SAMPLE_CONTENT.confirmedMessage
            : SAMPLE_CONTENT.cancelledMessage;
        window.clearTimeout(announceTimerRef.current);
        // Update the live region only after the page is no longer inert, so it is announced.
        announceTimerRef.current = window.setTimeout(
          () => setAnnouncement(message),
          ANNOUNCEMENT_DELAY_MS,
        );
      }
    }
  }, [isOpen]);

  // Native dialog events: platform close requests, browser-initiated closes and backdrop clicks.
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      closeDialog('cancelled');
    };

    const handleClose = () => {
      // The browser closed the dialog without going through React state.
      if (isShownRef.current && !dialog.open) {
        closeDialog('cancelled');
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      pressStartedOnBackdropRef.current = event.target === dialog;
    };

    const handleClick = (event: MouseEvent) => {
      const startedOnBackdrop = pressStartedOnBackdropRef.current;
      pressStartedOnBackdropRef.current = false;
      if (!startedOnBackdrop || event.target !== dialog) return;

      const rect = dialog.getBoundingClientRect();
      const isOutside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

      if (isOutside) {
        closeDialog('cancelled');
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('mousedown', handleMouseDown);
    dialog.addEventListener('click', handleClick);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('mousedown', handleMouseDown);
      dialog.removeEventListener('click', handleClick);
    };
  }, [closeDialog]);

  // While open: Escape closes, Tab / Shift+Tab wrap inside the dialog, focus cannot escape.
  React.useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || event.defaultPrevented) return;

      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        closeDialog('cancelled');
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements(dialog);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const focusIsInside =
        active instanceof HTMLElement && active !== dialog && dialog.contains(active);

      if (event.shiftKey) {
        if (!focusIsInside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!focusIsInside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      const dialog = dialogRef.current;
      const target = event.target;
      if (!dialog || !(target instanceof Node) || dialog.contains(target)) return;
      const [first] = getFocusableElements(dialog);
      first?.focus();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [isOpen, closeDialog]);

  // Clean up if the component unmounts while the dialog is open.
  React.useEffect(
    () => () => {
      window.clearTimeout(announceTimerRef.current);
      if (savedBodyOverflowRef.current !== null) {
        document.body.style.overflow = savedBodyOverflowRef.current;
        savedBodyOverflowRef.current = null;
      }
    },
    [],
  );

  return (
    <div className="cdd-root">
      <style>{STYLES}</style>

      <button
        ref={triggerRef}
        type="button"
        className="cdd-button cdd-button--primary"
        onClick={openDialog}
      >
        {SAMPLE_CONTENT.triggerLabel}
      </button>

      {/* Polite live region that reports the result after the dialog closes. */}
      <p className="cdd-status" role="status">
        {announcement}
      </p>

      <dialog
        ref={dialogRef}
        className="cdd-dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className="cdd-dialog__content">
          <h2 id={titleId} className="cdd-dialog__title">
            {SAMPLE_CONTENT.title}
          </h2>

          <p id={descriptionId} className="cdd-dialog__text">
            {SAMPLE_CONTENT.description}
          </p>

          <div className="cdd-dialog__actions">
            <button
              ref={cancelButtonRef}
              type="button"
              className="cdd-button cdd-button--secondary"
              onClick={() => closeDialog('cancelled')}
            >
              {SAMPLE_CONTENT.cancelLabel}
            </button>
            <button
              type="button"
              className="cdd-button cdd-button--primary"
              onClick={() => closeDialog('confirmed')}
            >
              {SAMPLE_CONTENT.confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
```
