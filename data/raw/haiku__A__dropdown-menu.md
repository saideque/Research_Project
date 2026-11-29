```tsx
import React, { useEffect, useId, useRef, useState } from "react";

type ActionId = "edit" | "duplicate" | "archive" | "delete";

interface MenuAction {
  id: ActionId;
  label: string;
  destructive?: boolean;
}

const SAMPLE_ITEM = {
  name: "Quarterly report.pdf",
  modified: "Edited 2 hours ago",
};

const ACTIONS: MenuAction[] = [
  { id: "edit", label: "Edit" },
  { id: "duplicate", label: "Duplicate" },
  { id: "archive", label: "Archive" },
  { id: "delete", label: "Delete", destructive: true },
];

const styles = `
.dd-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: min(360px, 100%);
  padding: 0.75rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #111827;
  box-sizing: border-box;
}
.dd-meta { display: flex; flex-direction: column; min-width: 0; }
.dd-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dd-modified { font-size: 0.85rem; color: #6b7280; }
.dd-root { position: relative; flex: none; }
.dd-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.8rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #ffffff;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.dd-trigger:hover { background: #f3f4f6; }
.dd-trigger:focus-visible,
.dd-item:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
.dd-caret { transition: transform 0.15s ease; }
.dd-trigger[aria-expanded="true"] .dd-caret { transform: rotate(180deg); }
.dd-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 10;
  min-width: 180px;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
}
.dd-separator { height: 1px; margin: 4px 0; background: #e5e7eb; }
.dd-item {
  display: block;
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dd-item:hover,
.dd-item:focus { background: #f3f4f6; outline: none; }
.dd-item-destructive { color: #b91c1c; }
.dd-item-destructive:hover,
.dd-item-destructive:focus { background: #fef2f2; }
.dd-status {
  margin-top: 0.75rem;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 0.9rem;
  color: #374151;
  min-height: 1.2em;
}
@media (prefers-color-scheme: dark) {
  .dd-card, .dd-trigger, .dd-menu { background: #1f2937; border-color: #374151; color: #f9fafb; }
  .dd-trigger:hover, .dd-item:hover, .dd-item:focus { background: #374151; }
  .dd-modified, .dd-status { color: #9ca3af; }
  .dd-separator { background: #374151; }
  .dd-item-destructive { color: #fca5a5; }
  .dd-item-destructive:hover, .dd-item-destructive:focus { background: #450a0a; }
}
`;

export default function DropdownMenu() {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [status, setStatus] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  // Close when clicking outside the component.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  // Move DOM focus to the active item whenever it changes while open.
  useEffect(() => {
    if (open) itemRefs.current[activeIndex]?.focus();
  }, [open, activeIndex]);

  const openMenu = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const closeMenu = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const chooseAction = (action: MenuAction) => {
    setStatus(`${action.label} selected for "${SAMPLE_ITEM.name}".`);
    closeMenu(true);
  };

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
        setActiveIndex((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => (i <= 0 ? last : i - 1));
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(last);
        break;
      case "Escape":
        event.preventDefault();
        closeMenu(true);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="dd-card">
        <div className="dd-meta">
          <span className="dd-name">{SAMPLE_ITEM.name}</span>
          <span className="dd-modified">{SAMPLE_ITEM.modified}</span>
        </div>

        <div className="dd-root" ref={rootRef}>
          <button
            ref={triggerRef}
            type="button"
            className="dd-trigger"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            aria-label={`Actions for ${SAMPLE_ITEM.name}`}
            onClick={handleTriggerClick}
            onKeyDown={handleTriggerKeyDown}
          >
            Actions
            <span className="dd-caret" aria-hidden="true">
              &#9662;
            </span>
          </button>

          {open && (
            <ul
              id={menuId}
              role="menu"
              aria-label={`Actions for ${SAMPLE_ITEM.name}`}
              className="dd-menu"
              onKeyDown={handleMenuKeyDown}
            >
              {ACTIONS.map((action, index) => (
                <React.Fragment key={action.id}>
                  {action.destructive && (
                    <li role="separator" className="dd-separator" />
                  )}
                  <li role="none">
                    <button
                      ref={(el) => {
                        itemRefs.current[index] = el;
                      }}
                      type="button"
                      role="menuitem"
                      tabIndex={index === activeIndex ? 0 : -1}
                      className={
                        action.destructive
                          ? "dd-item dd-item-destructive"
                          : "dd-item"
                      }
                      onClick={() => chooseAction(action)}
                      onMouseEnter={() => setActiveIndex(index)}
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

      <p className="dd-status" role="status" aria-live="polite">
        {status}
      </p>
    </>
  );
}
```
