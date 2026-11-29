```tsx
import React, { useEffect, useId, useRef, useState } from 'react';

/**
 * Accessible menu button with a dropdown of actions.
 * Implements the WAI-ARIA Authoring Practices "Menu Button" pattern.
 *
 * Keyboard support
 *   On the button
 *     Enter / Space ...... open the menu and focus the first item (closes it if already open)
 *     Arrow Down ......... open the menu and focus the first item
 *     Arrow Up ........... open the menu and focus the last item
 *   In the menu
 *     Arrow Down / Up .... move to the next / previous item (wraps around)
 *     Home / End ......... move to the first / last item
 *     Printable char ..... move to the next item whose label starts with that character
 *     Enter / Space ...... run the item, close the menu, return focus to the button
 *     Escape ............. close the menu and return focus to the button
 *     Tab / Shift+Tab .... close the menu and move focus to the next element / back to the button
 */

type ActionId = 'edit' | 'duplicate' | 'archive' | 'delete';
type FileStatus = 'active' | 'archived' | 'deleted';

interface MenuAction {
  id: ActionId;
  label: string;
  icon: React.ReactNode;
  /** Destructive actions get a distinct colour and icon (the text label still carries the meaning). */
  destructive?: boolean;
  /** Render a visual separator before this item. */
  separatorBefore?: boolean;
}

interface HistoryEntry {
  previous: FileStatus;
  verb: 'archive' | 'delete';
}

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      className="dm-icon"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/* ---------- Built-in sample data ---------- */

const SAMPLE_FILE = {
  baseName: 'Quarterly report',
  extension: 'pdf',
  owner: 'Priya Shah',
  updated: 'Updated 3 days ago',
} as const;

const ACTIONS: readonly MenuAction[] = [
  {
    id: 'edit',
    label: 'Edit',
    icon: (
      <Icon>
        <path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z" />
        <path d="M13.5 6.5l3 3" />
      </Icon>
    ),
  },
  {
    id: 'duplicate',
    label: 'Duplicate',
    icon: (
      <Icon>
        <rect x="8" y="8" width="12" height="12" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </Icon>
    ),
  },
  {
    id: 'archive',
    label: 'Archive',
    icon: (
      <Icon>
        <rect x="3" y="4" width="18" height="4" rx="1" />
        <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
        <path d="M10 12h4" />
      </Icon>
    ),
  },
  {
    id: 'delete',
    label: 'Delete',
    destructive: true,
    separatorBefore: true,
    icon: (
      <Icon>
        <path d="M4 7h16" />
        <path d="M10 11v6M14 11v6" />
        <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12" />
        <path d="M9 7V4h6v3" />
      </Icon>
    ),
  },
];

/* ---------- Styles (all colour pairs meet WCAG 2.2 AA contrast) ---------- */

const STYLES = `
.dm-root {
  color-scheme: light;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: #1f2937;
  background: #f3f4f6;
  padding: 2rem 1rem;
}
.dm-root *, .dm-root *::before, .dm-root *::after { box-sizing: border-box; }

.dm-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.dm-card {
  max-width: 36rem;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
}
.dm-file { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
.dm-file-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: #fee2e2;
  color: #991b1b;
  font-size: 0.75rem;
  font-weight: 700;
}
.dm-file-name { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
.dm-meta { margin: 0; font-size: 0.875rem; color: #4b5563; }
.dm-badge {
  display: inline-block;
  margin-inline-start: 0.25rem;
  padding: 0 0.5rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  vertical-align: middle;
}
.dm-badge--archived { background: #fef3c7; color: #92400e; }
.dm-badge--deleted { background: #fee2e2; color: #991b1b; }

.dm-wrap { position: relative; margin-inline-start: auto; }

.dm-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  min-width: 2.75rem;
  padding: 0.5rem 0.875rem;
  font: inherit;
  font-weight: 600;
  color: #111827;
  background: #ffffff;
  border: 1px solid #6b7280;
  border-radius: 0.5rem;
  cursor: pointer;
}
.dm-trigger:hover { background: #f3f4f6; }
.dm-trigger[aria-expanded="true"] { background: #e5e7eb; }
.dm-trigger:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.dm-chevron { transition: transform 150ms ease; }
.dm-trigger[aria-expanded="true"] .dm-chevron { transform: rotate(180deg); }

.dm-menu {
  position: absolute;
  top: calc(100% + 0.375rem);
  inset-inline-end: 0;
  z-index: 20;
  min-width: 12rem;
  max-width: calc(100vw - 2rem);
  margin: 0;
  padding: 0.375rem;
  list-style: none;
  background: #ffffff;
  border: 1px solid #8c8c8c;
  border-radius: 0.5rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  animation: dm-pop 120ms ease-out;
}
.dm-menu[hidden] { display: none; }

.dm-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  color: #1f2937;
  cursor: pointer;
  user-select: none;
}
.dm-item:focus { outline: 2px solid #1d4ed8; outline-offset: -2px; background: #eff6ff; }
.dm-item--danger { color: #b42318; }
.dm-item--danger:focus { outline-color: #b42318; background: #fef2f2; }
.dm-icon { flex: none; }
.dm-sep { height: 0; margin: 0.375rem 0.25rem; border-top: 1px solid #d1d5db; }

.dm-feedback {
  max-width: 36rem;
  min-height: 2.75rem;
  margin: 0.75rem auto 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}
.dm-status { margin: 0; }
.dm-undo {
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  font: inherit;
  font-weight: 600;
  color: #1d4ed8;
  background: #ffffff;
  border: 1px solid #1d4ed8;
  border-radius: 0.5rem;
  cursor: pointer;
}
.dm-undo:hover { background: #eff6ff; }
.dm-undo:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }

@keyframes dm-pop {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .dm-menu { animation: none; }
  .dm-chevron { transition: none; }
}

@media (forced-colors: active) {
  .dm-item:focus {
    forced-color-adjust: none;
    background: Highlight;
    color: HighlightText;
    outline: 2px solid HighlightText;
  }
  .dm-trigger:focus-visible,
  .dm-undo:focus-visible { outline-color: Highlight; }
}
`;

/* ---------- Component ---------- */

export default function ActionsMenuButton() {
  const baseId = useId();
  const buttonId = `${baseId}-button`;
  const menuId = `${baseId}-menu`;

  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<FileStatus>('active');
  const [copies, setCopies] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [message, setMessage] = useState('');

  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const initialFocusIndex = useRef(0);
  const spacePressedOnItem = useRef(false);
  const messageTimer = useRef<number | undefined>(undefined);

  const fileName = `${SAMPLE_FILE.baseName}.${SAMPLE_FILE.extension}`;
  const lastEntry = history.length > 0 ? history[history.length - 1] : undefined;
  const lastIndex = ACTIONS.length - 1;

  // Move focus into the menu once it has been rendered visible.
  useEffect(() => {
    if (open) itemRefs.current[initialFocusIndex.current]?.focus();
  }, [open]);

  // Close when the user presses a pointer outside the component.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => () => window.clearTimeout(messageTimer.current), []);

  /** Update the polite live region. Clearing first makes repeated messages re-announce. */
  const announce = (text: string) => {
    window.clearTimeout(messageTimer.current);
    setMessage('');
    messageTimer.current = window.setTimeout(() => setMessage(text), 100);
  };

  const openMenu = (focusIndex: number) => {
    initialFocusIndex.current = focusIndex;
    setOpen(true);
  };

  const closeMenu = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  };

  const focusItem = (index: number) => {
    const count = ACTIONS.length;
    itemRefs.current[((index % count) + count) % count]?.focus();
  };

  const getFocusedIndex = () =>
    itemRefs.current.findIndex((el) => el !== null && el === document.activeElement);

  const focusByFirstCharacter = (char: string, fromIndex: number) => {
    const needle = char.toLocaleLowerCase();
    for (let step = 1; step <= ACTIONS.length; step += 1) {
      const i = (fromIndex + step + ACTIONS.length) % ACTIONS.length;
      if (ACTIONS[i].label.toLocaleLowerCase().startsWith(needle)) {
        focusItem(i);
        return;
      }
    }
  };

  const runAction = (id: ActionId) => {
    if (status === 'deleted' && id !== 'delete') {
      announce(`“${fileName}” is deleted. Undo the deletion before using ${id}.`);
      return;
    }

    switch (id) {
      case 'edit':
        announce(`Opened “${fileName}” for editing.`);
        break;
      case 'duplicate': {
        const next = copies + 1;
        setCopies(next);
        announce(`Created “${SAMPLE_FILE.baseName} (copy ${next}).${SAMPLE_FILE.extension}”.`);
        break;
      }
      case 'archive':
        if (status === 'archived') {
          announce(`“${fileName}” is already archived.`);
          break;
        }
        setHistory((h) => [...h, { previous: status, verb: 'archive' }]);
        setStatus('archived');
        announce(`Archived “${fileName}”. You can undo this.`);
        break;
      case 'delete':
        if (status === 'deleted') {
          announce(`“${fileName}” is already deleted.`);
          break;
        }
        setHistory((h) => [...h, { previous: status, verb: 'delete' }]);
        setStatus('deleted');
        announce(`Deleted “${fileName}”. You can undo this.`);
        break;
      default:
        break;
    }
  };

  const activate = (action: MenuAction) => {
    closeMenu(true);
    runAction(action.id);
  };

  const handleUndo = () => {
    if (!lastEntry) return;
    const remaining = history.slice(0, -1);
    setHistory(remaining);
    setStatus(lastEntry.previous);

    if (lastEntry.verb === 'archive') {
      announce(`Unarchived “${fileName}”.`);
    } else if (lastEntry.previous === 'archived') {
      announce(`Restored “${fileName}” to the archive.`);
    } else {
      announce(`Restored “${fileName}”.`);
    }

    // The Undo button disappears when nothing is left to undo, so keep focus somewhere sensible.
    if (remaining.length === 0) buttonRef.current?.focus();
  };

  /* ----- Event handlers ----- */

  const handleButtonClick = () => {
    if (open) closeMenu(true);
    else openMenu(0);
  };

  const handleButtonKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (open) focusItem(0);
        else openMenu(0);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (open) focusItem(lastIndex);
        else openMenu(lastIndex);
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(true);
        }
        break;
      default:
        break;
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const index = getFocusedIndex();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusItem(index < 0 ? 0 : index + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusItem(index < 0 ? lastIndex : index - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusItem(0);
        break;
      case 'End':
        event.preventDefault();
        focusItem(lastIndex);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        closeMenu(true);
        break;
      case 'Tab':
        if (event.shiftKey) {
          // The previous element in the tab order is the menu button itself.
          event.preventDefault();
          closeMenu(true);
        } else {
          // Put focus on the button first so the browser's default Tab moves to the
          // element after this component, then close the menu.
          buttonRef.current?.focus();
          setOpen(false);
        }
        break;
      case 'Enter':
        event.preventDefault();
        if (!event.repeat && index >= 0) activate(ACTIONS[index]);
        break;
      case ' ':
        // Activate on keyup so the key release cannot "click" the button that receives focus.
        event.preventDefault();
        spacePressedOnItem.current = index >= 0;
        break;
      default:
        if (
          event.key.length === 1 &&
          event.key.trim() !== '' &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey
        ) {
          event.preventDefault();
          focusByFirstCharacter(event.key, index);
        }
        break;
    }
  };

  const handleMenuKeyUp = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== ' ' || !spacePressedOnItem.current) return;
    spacePressedOnItem.current = false;
    const index = getFocusedIndex();
    if (index >= 0) {
      event.preventDefault();
      activate(ACTIONS[index]);
    }
  };

  const handleMenuMouseDown = (event: React.MouseEvent<HTMLUListElement>) => {
    // Clicking the menu's padding or separator should not pull focus out of the menu.
    if (!(event.target as Element).closest('[role="menuitem"]')) event.preventDefault();
  };

  const handleWrapBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    // Close when keyboard or assistive-technology focus moves to something outside the component.
    const next = event.relatedTarget as Node | null;
    if (open && next && wrapRef.current && !wrapRef.current.contains(next)) {
      setOpen(false);
    }
  };

  /* ----- Render ----- */

  return (
    <div className="dm-root">
      <style>{STYLES}</style>

      <div className="dm-card">
        <div className="dm-file">
          <span className="dm-file-icon" aria-hidden="true">
            PDF
          </span>
          <div>
            <p className="dm-file-name">
              {fileName}
              {status !== 'active' && (
                <>
                  {' '}
                  <span className={`dm-badge dm-badge--${status}`}>
                    {status === 'archived' ? 'Archived' : 'Deleted'}
                  </span>
                </>
              )}
            </p>
            <p className="dm-meta">
              {SAMPLE_FILE.owner}
              <span aria-hidden="true"> · </span>
              <span className="dm-sr-only">, </span>
              {SAMPLE_FILE.updated}
            </p>
          </div>
        </div>

        <div className="dm-wrap" ref={wrapRef} onBlur={handleWrapBlur}>
          <button
            ref={buttonRef}
            id={buttonId}
            type="button"
            className="dm-trigger"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={handleButtonClick}
            onKeyDown={handleButtonKeyDown}
          >
            <span>Actions</span>
            <span className="dm-sr-only"> for {fileName}</span>
            <svg
              className="dm-chevron"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          <ul
            id={menuId}
            role="menu"
            aria-labelledby={buttonId}
            className="dm-menu"
            hidden={!open}
            onKeyDown={handleMenuKeyDown}
            onKeyUp={handleMenuKeyUp}
            onMouseDown={handleMenuMouseDown}
          >
            {ACTIONS.map((action, index) => (
              <React.Fragment key={action.id}>
                {action.separatorBefore && <li role="separator" className="dm-sep" />}
                <li
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  role="menuitem"
                  tabIndex={-1}
                  className={`dm-item${action.destructive ? ' dm-item--danger' : ''}`}
                  onClick={() => activate(action)}
                  onMouseMove={(event) => {
                    // Keep hover and focus in sync so only one item is ever highlighted.
                    if (document.activeElement !== event.currentTarget) event.currentTarget.focus();
                  }}
                >
                  {action.icon}
                  <span>{action.label}</span>
                </li>
              </React.Fragment>
            ))}
          </ul>
        </div>
      </div>

      <div className="dm-feedback">
        <p className="dm-status" role="status" aria-live="polite" aria-atomic="true">
          {message}
        </p>
        {lastEntry && (
          <button type="button" className="dm-undo" onClick={handleUndo}>
            Undo<span className="dm-sr-only"> {lastEntry.verb}</span>
          </button>
        )}
      </div>
    </div>
  );
}
```
