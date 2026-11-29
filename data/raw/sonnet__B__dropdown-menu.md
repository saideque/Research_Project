```tsx
import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

type ActionKey = "edit" | "duplicate" | "archive" | "delete";

interface MenuAction {
  key: ActionKey;
  label: string;
  danger?: boolean;
}

const ACTIONS: MenuAction[] = [
  { key: "edit", label: "Edit" },
  { key: "duplicate", label: "Duplicate" },
  { key: "archive", label: "Archive" },
  { key: "delete", label: "Delete", danger: true },
];

// Built-in sample data so the component works without props.
const SAMPLE_DOCUMENT = { name: "Quarterly report" };

const STYLES = `
.mm-root {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  color: #1a1a1a;
  background: #ffffff;
  max-width: 36rem;
  padding: 16px;
  line-height: 1.5;
}
.mm-root h2 { font-size: 1.25rem; margin: 0 0 8px; }
.mm-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  border: 1px solid #595959;
  border-radius: 8px;
  padding: 12px 16px;
}
.mm-card p { margin: 0; }
.mm-meta { color: #4a4a4a; font-size: 0.875rem; }
.mm-wrapper { position: relative; display: inline-block; }
.mm-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  min-width: 44px;
  padding: 8px 16px;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: #1d4ed8;
  border: 2px solid #1d4ed8;
  border-radius: 6px;
  cursor: pointer;
}
.mm-button:hover { background: #1e40af; border-color: #1e40af; }
.mm-button[aria-expanded="true"] { background: #1e3a8a; border-color: #1e3a8a; }
.mm-chevron {
  width: 0.75em;
  height: 0.75em;
  transition: transform 150ms ease;
}
.mm-button[aria-expanded="true"] .mm-chevron { transform: rotate(180deg); }
.mm-button:focus-visible,
.mm-undo:focus-visible {
  outline: 3px solid #1a1a1a;
  outline-offset: 3px;
  box-shadow: 0 0 0 3px #ffffff;
}
.mm-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 10;
  min-width: 12rem;
  max-width: calc(100vw - 32px);
  margin: 0;
  padding: 4px;
  list-style: none;
  background: #ffffff;
  border: 1px solid #1a1a1a;
  border-radius: 6px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
}
.mm-separator {
  height: 1px;
  margin: 4px 0;
  background: #595959;
}
.mm-item {
  display: block;
  width: 100%;
  min-height: 44px;
  padding: 8px 12px;
  font: inherit;
  text-align: left;
  color: #1a1a1a;
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
}
.mm-item.mm-danger { color: #9b1c1c; }
.mm-item:hover { background: #e5e7eb; }
.mm-item:focus { outline: none; }
.mm-item:focus-visible,
.mm-item:focus {
  background: #1d4ed8;
  color: #ffffff;
  outline: 3px solid #1a1a1a;
  outline-offset: -3px;
}
.mm-item.mm-danger:focus-visible,
.mm-item.mm-danger:focus {
  background: #9b1c1c;
  color: #ffffff;
}
.mm-status {
  margin-top: 12px;
  min-height: 1.5em;
  font-size: 0.9375rem;
}
.mm-undo {
  min-height: 44px;
  min-width: 44px;
  padding: 8px 16px;
  font: inherit;
  font-weight: 600;
  color: #1a1a1a;
  background: #ffffff;
  border: 2px solid #1a1a1a;
  border-radius: 6px;
  cursor: pointer;
}
.mm-undo:hover { background: #e5e7eb; }
.mm-visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@media (prefers-reduced-motion: reduce) {
  .mm-chevron { transition: none; }
}
@media (forced-colors: active) {
  .mm-button, .mm-undo { border: 2px solid ButtonText; }
  .mm-menu { border: 2px solid CanvasText; }
  .mm-item:focus, .mm-item:focus-visible {
    background: Highlight;
    color: HighlightText;
    outline: 2px solid HighlightText;
  }
}
`;

export default function ActionsDropdownMenu() {
  const baseId = useId();
  const buttonId = `${baseId}-button`;
  const menuId = `${baseId}-menu`;
  const headingId = `${baseId}-heading`;

  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);
  const [copies, setCopies] = useState(0);
  const [deleted, setDeleted] = useState(false);
  const [message, setMessage] = useState("");

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const initialFocus = useRef<"first" | "last">("first");
  const restoreFocusToButton = useRef(false);
  const typeahead = useRef<{ buffer: string; timer: number | undefined }>({
    buffer: "",
    timer: undefined,
  });

  const name = SAMPLE_DOCUMENT.name;

  const openMenu = useCallback((where: "first" | "last") => {
    initialFocus.current = where;
    setOpen(true);
  }, []);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Move focus into the menu when it opens (roving focus on real DOM focus).
  useEffect(() => {
    if (!open) return;
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const target =
      initialFocus.current === "last" ? items[items.length - 1] : items[0];
    target?.focus();
  }, [open]);

  // Close when the user clicks or focus moves outside the component.
  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: Event) => {
      const target = event.target as Node | null;
      if (wrapperRef.current && target && !wrapperRef.current.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
    };
  }, [open]);

  // Manage focus after Delete / Undo, since the trigger is removed or restored.
  useEffect(() => {
    if (deleted) {
      undoRef.current?.focus();
    } else if (restoreFocusToButton.current) {
      restoreFocusToButton.current = false;
      buttonRef.current?.focus();
    }
  }, [deleted]);

  useEffect(() => {
    const state = typeahead.current;
    return () => window.clearTimeout(state.timer);
  }, []);

  const runAction = (key: ActionKey) => {
    switch (key) {
      case "edit":
        setMessage(`Editing "${name}". This demo has no editor attached.`);
        break;
      case "duplicate": {
        const next = copies + 1;
        setCopies(next);
        setMessage(`Duplicated "${name}". Copies: ${next}.`);
        break;
      }
      case "archive":
        if (archived) {
          setMessage(`"${name}" is already archived.`);
        } else {
          setArchived(true);
          setMessage(`Archived "${name}".`);
        }
        break;
      case "delete":
        setDeleted(true);
        setMessage(`Deleted "${name}". Use the Undo button to restore it.`);
        break;
    }
  };

  const handleItemClick = (key: ActionKey) => {
    setOpen(false);
    if (key !== "delete") buttonRef.current?.focus();
    runAction(key);
  };

  const handleUndo = () => {
    restoreFocusToButton.current = true;
    setDeleted(false);
    setMessage(`Restored "${name}".`);
  };

  const handleButtonKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      closeMenu(true);
    }
  };

  const focusItem = (index: number) => {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    if (items.length === 0) return;
    items[(index + items.length) % items.length].focus();
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const current = items.findIndex((el) => el === document.activeElement);

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusItem(current + 1);
        return;
      case "ArrowUp":
        event.preventDefault();
        focusItem(current - 1);
        return;
      case "Home":
        event.preventDefault();
        focusItem(0);
        return;
      case "End":
        event.preventDefault();
        focusItem(items.length - 1);
        return;
      case "Escape":
        event.preventDefault();
        closeMenu(true);
        return;
      case "Tab":
        // Close the menu and let focus continue from the trigger button.
        closeMenu(true);
        return;
      default:
        break;
    }

    // Type-ahead: jump to the next item whose label starts with typed characters.
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key !== " "
    ) {
      const state = typeahead.current;
      window.clearTimeout(state.timer);
      state.buffer += event.key.toLowerCase();
      state.timer = window.setTimeout(() => {
        state.buffer = "";
      }, 500);

      const labels = ACTIONS.map((a) => a.label.toLowerCase());
      const singleRepeated = state.buffer.split("").every((c) => c === state.buffer[0]);
      const needle = singleRepeated ? state.buffer[0] : state.buffer;
      const startAt = singleRepeated ? current + 1 : current;
      for (let i = 0; i < labels.length; i++) {
        const idx = (startAt + i + labels.length) % labels.length;
        if (labels[idx].startsWith(needle)) {
          event.preventDefault();
          focusItem(idx);
          break;
        }
      }
    }
  };

  return (
    <section className="mm-root" aria-labelledby={headingId}>
      <style>{STYLES}</style>
      <h2 id={headingId}>Document actions</h2>

      {deleted ? (
        <div className="mm-card">
          <p>
            <strong>{name}</strong> was deleted.
          </p>
          <button
            ref={undoRef}
            type="button"
            className="mm-undo"
            onClick={handleUndo}
          >
            Undo
            <span className="mm-visually-hidden"> delete of {name}</span>
          </button>
        </div>
      ) : (
        <div className="mm-card">
          <div>
            <p>
              <strong>{name}</strong>
            </p>
            <p className="mm-meta">
              Status: {archived ? "Archived" : "Active"} &middot; Copies: {copies}
            </p>
          </div>

          <div className="mm-wrapper" ref={wrapperRef}>
            <button
              ref={buttonRef}
              id={buttonId}
              type="button"
              className="mm-button"
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={open ? menuId : undefined}
              onClick={() => (open ? closeMenu(false) : openMenu("first"))}
              onKeyDown={handleButtonKeyDown}
            >
              Actions
              <span className="mm-visually-hidden"> for {name}</span>
              <svg
                className="mm-chevron"
                viewBox="0 0 12 12"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M1 3.5 6 8.5 11 3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {open && (
              <ul
                id={menuId}
                role="menu"
                aria-labelledby={buttonId}
                className="mm-menu"
                onKeyDown={handleMenuKeyDown}
              >
                {ACTIONS.map((action, index) => (
                  <React.Fragment key={action.key}>
                    {action.danger && (
                      <li role="separator" className="mm-separator" />
                    )}
                    <li role="none">
                      <button
                        ref={(el) => {
                          itemRefs.current[index] = el;
                        }}
                        type="button"
                        role="menuitem"
                        tabIndex={-1}
                        className={`mm-item${action.danger ? " mm-danger" : ""}`}
                        onClick={() => handleItemClick(action.key)}
                        onMouseMove={(e) => {
                          if (document.activeElement !== e.currentTarget) {
                            e.currentTarget.focus();
                          }
                        }}
                      >
                        {action.label}
                      </button>
                    </li>
                  </React.Fragment>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Polite live region announces the result of each action. */}
      <div className="mm-status" role="status" aria-live="polite" aria-atomic="true">
        {message}
      </div>
    </section>
  );
}
```
