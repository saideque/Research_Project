```tsx
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

type ActionId = "edit" | "duplicate" | "archive" | "delete";

interface MenuAction {
  id: ActionId;
  label: string;
  pastTense: string;
  destructive?: boolean;
  icon: React.ReactNode;
}

const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

const ACTIONS: MenuAction[] = [
  {
    id: "edit",
    label: "Edit",
    pastTense: "opened for editing",
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    id: "duplicate",
    label: "Duplicate",
    pastTense: "duplicated",
    icon: (
      <svg {...iconProps}>
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
    ),
  },
  {
    id: "archive",
    label: "Archive",
    pastTense: "archived",
    icon: (
      <svg {...iconProps}>
        <rect x="2" y="3" width="20" height="5" rx="1" />
        <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
        <path d="M10 12h4" />
      </svg>
    ),
  },
  {
    id: "delete",
    label: "Delete",
    pastTense: "deleted",
    destructive: true,
    icon: (
      <svg {...iconProps}>
        <path d="M3 6h18" />
        <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6M14 11v6" />
      </svg>
    ),
  },
];

const SAMPLE_ITEM = {
  name: "Quarterly report.docx",
  meta: "Last modified yesterday by Alex Rivera",
};

const CSS = `
.ddm-root {
  position: relative;
  display: inline-block;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
.ddm-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  background: #1f2937;
  border: 2px solid #1f2937;
  border-radius: 8px;
  cursor: pointer;
}
.ddm-trigger:hover { background: #111827; border-color: #111827; }
.ddm-trigger:focus-visible,
.ddm-item:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.ddm-chevron { transition: transform 120ms ease; }
.ddm-trigger[aria-expanded="true"] .ddm-chevron { transform: rotate(180deg); }
.ddm-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 10;
  min-width: 200px;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #ffffff;
  color: #111827;
  border: 1px solid #6b7280;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.18);
}
.ddm-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  font: inherit;
  font-size: 15px;
  text-align: left;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}
.ddm-item:hover,
.ddm-item:focus {
  background: #e5e7eb;
}
.ddm-item:focus { outline: 2px solid #1d4ed8; outline-offset: -2px; }
.ddm-item--danger { color: #b42318; }
.ddm-item--danger:hover,
.ddm-item--danger:focus { background: #fee4e2; }
.ddm-sep {
  height: 1px;
  margin: 6px 4px;
  background: #d1d5db;
}
.ddm-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 16px 20px;
  max-width: 560px;
  background: #ffffff;
  color: #111827;
  border: 1px solid #d1d5db;
  border-radius: 12px;
}
.ddm-card h2 { margin: 0 0 4px; font-size: 17px; }
.ddm-card p { margin: 0; font-size: 14px; color: #4b5563; }
.ddm-status {
  margin: 16px 0 0;
  min-height: 1.5em;
  font-size: 14px;
  color: #1f2937;
}
.ddm-page { padding: 24px; }
@media (prefers-reduced-motion: reduce) {
  .ddm-chevron { transition: none; }
}
@media (forced-colors: active) {
  .ddm-menu { border: 1px solid CanvasText; }
  .ddm-item:focus { outline: 2px solid Highlight; }
}
`;

export default function DropdownMenu(): JSX.Element {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocus = useRef<number | null>(null);
  const typeahead = useRef<{ text: string; timer: number | undefined }>({
    text: "",
    timer: undefined,
  });

  const uid = useId();
  const buttonId = `${uid}-button`;
  const menuId = `${uid}-menu`;

  const openMenu = useCallback((index: number) => {
    pendingFocus.current = index;
    setOpen(true);
  }, []);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Move focus into the menu after it opens.
  useEffect(() => {
    if (open && pendingFocus.current !== null) {
      itemRefs.current[pendingFocus.current]?.focus();
      pendingFocus.current = null;
    }
  }, [open]);

  // Close when clicking or tapping outside.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    const t = typeahead.current;
    return () => window.clearTimeout(t.timer);
  }, []);

  const focusItem = (index: number) => {
    const count = ACTIONS.length;
    itemRefs.current[(index + count) % count]?.focus();
  };

  const currentIndex = () =>
    itemRefs.current.findIndex((el) => el === document.activeElement);

  const onButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openMenu(0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openMenu(ACTIONS.length - 1);
    }
  };

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const idx = currentIndex();
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusItem(idx + 1);
        return;
      case "ArrowUp":
        e.preventDefault();
        focusItem(idx - 1);
        return;
      case "Home":
        e.preventDefault();
        focusItem(0);
        return;
      case "End":
        e.preventDefault();
        focusItem(ACTIONS.length - 1);
        return;
      case "Escape":
        e.preventDefault();
        closeMenu(true);
        return;
      case "Tab":
        // Close and let Tab continue from the trigger button.
        setOpen(false);
        buttonRef.current?.focus();
        return;
      default:
        break;
    }

    // Type-ahead: jump to the item that starts with the typed characters.
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") {
      const t = typeahead.current;
      window.clearTimeout(t.timer);
      t.text += e.key.toLowerCase();
      t.timer = window.setTimeout(() => {
        t.text = "";
      }, 500);
      const ordered = [...ACTIONS.keys()];
      const rotated = [...ordered.slice(idx + 1), ...ordered.slice(0, idx + 1)];
      const match = rotated.find((i) =>
        ACTIONS[i].label.toLowerCase().startsWith(t.text)
      );
      if (match !== undefined) {
        e.preventDefault();
        focusItem(match);
      }
    }
  };

  const onSelect = (action: MenuAction) => {
    setStatus(`"${SAMPLE_ITEM.name}" ${action.pastTense}.`);
    closeMenu(true);
  };

  return (
    <div className="ddm-page">
      <style>{CSS}</style>

      <div className="ddm-card">
        <div>
          <h2>{SAMPLE_ITEM.name}</h2>
          <p>{SAMPLE_ITEM.meta}</p>
        </div>

        <div className="ddm-root" ref={rootRef}>
          <button
            ref={buttonRef}
            id={buttonId}
            type="button"
            className="ddm-trigger"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => (open ? closeMenu(false) : openMenu(0))}
            onKeyDown={onButtonKeyDown}
          >
            Actions
            <svg
              className="ddm-chevron"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <ul
            id={menuId}
            role="menu"
            aria-labelledby={buttonId}
            className="ddm-menu"
            style={{ display: open ? "block" : "none" }}
            onKeyDown={onMenuKeyDown}
          >
            {ACTIONS.map((action, i) => (
              <React.Fragment key={action.id}>
                {action.destructive && (
                  <li role="separator" className="ddm-sep" />
                )}
                <li role="none">
                  <button
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    className={`ddm-item${action.destructive ? " ddm-item--danger" : ""}`}
                    onClick={() => onSelect(action)}
                    onMouseEnter={(e) => e.currentTarget.focus()}
                  >
                    {action.icon}
                    <span>{action.label}</span>
                  </button>
                </li>
              </React.Fragment>
            ))}
          </ul>
        </div>
      </div>

      <p className="ddm-status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
```
