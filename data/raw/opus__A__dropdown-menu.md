```tsx
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

type ActionId = "edit" | "duplicate" | "archive" | "delete";

interface MenuAction {
  id: ActionId;
  label: string;
  destructive?: boolean;
  icon: React.ReactNode;
  message: (itemName: string) => string;
}

const SAMPLE_ITEM = {
  name: "Q3 Financial Report",
  meta: "PDF · 2.4 MB · Updated 2 days ago",
};

const iconProps: React.SVGProps<SVGSVGElement> = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: "false",
};

const ACTIONS: MenuAction[] = [
  {
    id: "edit",
    label: "Edit",
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
    message: (name) => `Opened “${name}” for editing.`,
  },
  {
    id: "duplicate",
    label: "Duplicate",
    icon: (
      <svg {...iconProps}>
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
    ),
    message: (name) => `Created a copy of “${name}”.`,
  },
  {
    id: "archive",
    label: "Archive",
    icon: (
      <svg {...iconProps}>
        <rect x="2" y="3" width="20" height="5" rx="1" />
        <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
        <path d="M10 12h4" />
      </svg>
    ),
    message: (name) => `Archived “${name}”.`,
  },
  {
    id: "delete",
    label: "Delete",
    destructive: true,
    icon: (
      <svg {...iconProps}>
        <path d="M3 6h18" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
      </svg>
    ),
    message: (name) => `Deleted “${name}”.`,
  },
];

const styles = `
  .ddm-demo {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    color: #111827;
    max-width: 440px;
    padding: 24px;
  }
  .ddm-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 20px;
    background: #ffffff;
    border: 1px solid #d1d5db;
    border-radius: 12px;
  }
  .ddm-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
  }
  .ddm-meta {
    margin: 4px 0 0;
    font-size: 0.875rem;
    color: #4b5563;
  }
  .ddm-root {
    position: relative;
    flex-shrink: 0;
  }
  .ddm-trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 14px;
    font: inherit;
    font-size: 0.875rem;
    font-weight: 500;
    color: #111827;
    background: #ffffff;
    border: 1px solid #6b7280;
    border-radius: 8px;
    cursor: pointer;
  }
  .ddm-trigger:hover,
  .ddm-trigger[aria-expanded="true"] {
    background: #f3f4f6;
  }
  .ddm-trigger:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 2px;
  }
  .ddm-chevron {
    transition: transform 150ms ease;
  }
  .ddm-trigger[aria-expanded="true"] .ddm-chevron {
    transform: rotate(180deg);
  }
  .ddm-menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    z-index: 10;
    min-width: 200px;
    margin: 0;
    padding: 6px;
    list-style: none;
    background: #ffffff;
    border: 1px solid #d1d5db;
    border-radius: 10px;
    box-shadow: 0 10px 24px rgba(17, 24, 39, 0.14);
  }
  .ddm-menu[hidden] {
    display: none;
  }
  .ddm-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 40px;
    padding: 0 12px;
    font: inherit;
    font-size: 0.875rem;
    color: #111827;
    text-align: left;
    background: transparent;
    border: 0;
    border-radius: 6px;
    cursor: pointer;
  }
  .ddm-item:hover {
    background: #f3f4f6;
  }
  .ddm-item:focus {
    background: #eff6ff;
    outline: 2px solid #2563eb;
    outline-offset: -2px;
  }
  .ddm-item--danger {
    color: #b91c1c;
  }
  .ddm-item--danger:hover {
    background: #fef2f2;
  }
  .ddm-item--danger:focus {
    background: #fef2f2;
    outline-color: #b91c1c;
  }
  .ddm-separator {
    height: 1px;
    margin: 6px 4px;
    background: #e5e7eb;
  }
  .ddm-status {
    min-height: 1.25em;
    margin: 12px 0 0;
    font-size: 0.875rem;
    color: #374151;
  }
  .ddm-sr-only {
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
  @media (prefers-reduced-motion: reduce) {
    .ddm-chevron {
      transition: none;
    }
  }
`;

export default function DropdownMenu() {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [status, setStatus] = useState<{ text: string; key: number }>({ text: "", key: 0 });

  const baseId = useId();
  const buttonId = `${baseId}-button`;
  const menuId = `${baseId}-menu`;

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const openMenu = useCallback((index: number) => {
    setActiveIndex(index);
    setOpen(true);
  }, []);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Move focus to the active item whenever the menu is open.
  useEffect(() => {
    if (open) itemRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  // Close when the user clicks or moves focus outside the component.
  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: Event) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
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

  const handleTriggerClick = () => {
    if (open) closeMenu(true);
    else openMenu(0);
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(ACTIONS.length - 1);
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const last = ACTIONS.length - 1;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((i) => (i === last ? 0 : i + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => (i === 0 ? last : i - 1));
        break;
      case "Home":
      case "PageUp":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
      case "PageDown":
        event.preventDefault();
        setActiveIndex(last);
        break;
      case "Escape":
        event.preventDefault();
        closeMenu(true);
        break;
      case "Tab":
        // Return focus to the trigger and let the browser continue the Tab move.
        closeMenu(true);
        break;
      default: {
        // Type-ahead: jump to the next item starting with the typed character.
        const isPrintable =
          event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey;
        if (!isPrintable) return;
        const char = event.key.toLowerCase();
        for (let step = 1; step <= ACTIONS.length; step++) {
          const index = (activeIndex + step) % ACTIONS.length;
          if (ACTIONS[index].label.toLowerCase().startsWith(char)) {
            setActiveIndex(index);
            break;
          }
        }
      }
    }
  };

  const handleSelect = (action: MenuAction) => {
    closeMenu(true);
    setStatus((prev) => ({ text: action.message(SAMPLE_ITEM.name), key: prev.key + 1 }));
  };

  return (
    <div className="ddm-demo">
      <style>{styles}</style>

      <div className="ddm-card">
        <div>
          <h2 className="ddm-title">{SAMPLE_ITEM.name}</h2>
          <p className="ddm-meta">{SAMPLE_ITEM.meta}</p>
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
            onClick={handleTriggerClick}
            onKeyDown={handleTriggerKeyDown}
          >
            Actions
            <span className="ddm-sr-only"> for {SAMPLE_ITEM.name}</span>
            <svg {...iconProps} className="ddm-chevron">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <ul
            id={menuId}
            role="menu"
            aria-labelledby={buttonId}
            className="ddm-menu"
            hidden={!open}
            onKeyDown={handleMenuKeyDown}
          >
            {ACTIONS.map((action, index) => (
              <React.Fragment key={action.id}>
                {action.destructive && <li role="separator" className="ddm-separator" />}
                <li role="none">
                  <button
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    className={`ddm-item${action.destructive ? " ddm-item--danger" : ""}`}
                    onClick={() => handleSelect(action)}
                    onMouseEnter={() => setActiveIndex(index)}
                    onFocus={() => setActiveIndex(index)}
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

      <div role="status" className="ddm-status">
        <span key={status.key}>{status.text}</span>
      </div>
    </div>
  );
}
```
