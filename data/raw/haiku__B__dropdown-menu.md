```tsx
import React, { useEffect, useId, useRef, useState } from "react";

type ActionId = "edit" | "duplicate" | "archive" | "delete";

interface MenuItemDef {
  id: ActionId;
  label: string;
  destructive?: boolean;
}

interface SampleDocument {
  name: string;
  archived: boolean;
  deleted: boolean;
  copies: number;
}

const MENU_ITEMS: MenuItemDef[] = [
  { id: "edit", label: "Edit" },
  { id: "duplicate", label: "Duplicate" },
  { id: "archive", label: "Archive" },
  { id: "delete", label: "Delete", destructive: true },
];

const INITIAL_DOC: SampleDocument = {
  name: "Q3 Planning Notes",
  archived: false,
  deleted: false,
  copies: 0,
};

const CSS = `
.dm-root {
  position: relative;
  display: inline-block;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 16px;
  color: #1a1a1a;
  background: #ffffff;
}
.dm-doc { margin: 0 0 12px; font-size: 16px; }
.dm-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 16px;
  border: 1px solid #767676;
  border-radius: 6px;
  background: #ffffff;
  color: #1a1a1a;
  font: inherit;
  cursor: pointer;
}
.dm-trigger:hover { background: #f2f2f2; }
.dm-trigger:focus-visible,
.dm-item:focus-visible {
  outline: 3px solid #1a4fd6;
  outline-offset: 2px;
}
.dm-menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 10;
  min-width: 200px;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  background: #ffffff;
  border: 1px solid #767676;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.dm-menu li { margin: 0; padding: 0; }
.dm-item {
  display: block;
  width: 100%;
  min-height: 44px;
  padding: 8px 16px;
  border: 0;
  background: none;
  color: #1a1a1a;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dm-item:hover,
.dm-item:focus {
  background: #e8eefc;
}
.dm-item.dm-destructive { color: #a10f0f; }
.dm-item.dm-destructive:hover,
.dm-item.dm-destructive:focus { background: #fbeaea; }
.dm-sep { height: 1px; margin: 4px 0; background: #d0d0d0; }
.dm-status { margin: 12px 0 0; min-height: 1.5em; font-size: 16px; }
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
`;

export default function DropdownMenu() {
  const baseId = useId();
  const triggerId = `${baseId}-trigger`;
  const menuId = `${baseId}-menu`;

  const [doc, setDoc] = useState<SampleDocument>(INITIAL_DOC);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [status, setStatus] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Roving focus: move DOM focus to the active menu item whenever it changes while open.
  useEffect(() => {
    if (open) {
      itemRefs.current[activeIndex]?.focus();
    }
  }, [open, activeIndex]);

  const openMenu = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const closeMenu = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  };

  // Close when focus leaves the component entirely (Tab, or a click outside).
  const handleRootBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setOpen(false);
    }
  };

  const runAction = (id: ActionId) => {
    switch (id) {
      case "edit":
        setStatus(`Editing "${doc.name}".`);
        break;
      case "duplicate":
        setDoc((d) => ({ ...d, copies: d.copies + 1 }));
        setStatus(`Duplicated "${doc.name}".`);
        break;
      case "archive":
        setDoc((d) => ({ ...d, archived: true }));
        setStatus(`"${doc.name}" was archived.`);
        break;
      case "delete":
        setDoc((d) => ({ ...d, deleted: true }));
        setStatus(`"${doc.name}" was deleted.`);
        break;
    }
  };

  const handleSelect = (id: ActionId) => {
    runAction(id);
    closeMenu(true);
  };

  const handleTriggerClick = () => {
    if (open) {
      closeMenu(true);
    } else {
      openMenu(0);
    }
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(MENU_ITEMS.length - 1);
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const last = MENU_ITEMS.length - 1;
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
        // Do not prevent default: focus moves on naturally and the menu closes via blur.
        setOpen(false);
        break;
      default: {
        // Type-ahead: move to the next item whose label starts with the typed character.
        const isPrintable =
          event.key.length === 1 &&
          event.key.trim() !== "" &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey;
        if (!isPrintable) break;
        const typed = event.key.toLowerCase();
        const indices = MENU_ITEMS.map((_, i) => i);
        const order = [
          ...indices.slice(activeIndex + 1),
          ...indices.slice(0, activeIndex + 1),
        ];
        const match = order.find((i) => MENU_ITEMS[i].label.toLowerCase().startsWith(typed));
        if (match !== undefined) setActiveIndex(match);
        break;
      }
    }
  };

  const docLabel = [
    doc.name,
    doc.archived ? "(archived)" : "",
    doc.deleted ? "(deleted)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <style>{CSS}</style>
      <div className="dm-root" ref={rootRef} onBlur={handleRootBlur}>
        <p className="dm-doc">
          <strong>{docLabel}</strong>
          {doc.copies > 0 ? `, ${doc.copies} ${doc.copies === 1 ? "copy" : "copies"} made` : ""}
        </p>

        <button
          id={triggerId}
          ref={triggerRef}
          type="button"
          className="dm-trigger"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={handleTriggerClick}
          onKeyDown={handleTriggerKeyDown}
        >
          <span>Actions</span>
          <span className="dm-sr-only">for {doc.name}</span>
          <span aria-hidden="true">{open ? "▴" : "▾"}</span>
        </button>

        {open && (
          <ul
            id={menuId}
            role="menu"
            aria-labelledby={triggerId}
            className="dm-menu"
            onKeyDown={handleMenuKeyDown}
          >
            {MENU_ITEMS.map((item, index) => (
              <React.Fragment key={item.id}>
                {item.id === "delete" && <li role="separator" className="dm-sep" />}
                <li role="none">
                  <button
                    ref={(el) => {
                      itemRefs.current[index] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={index === activeIndex ? 0 : -1}
                    className={`dm-item${item.destructive ? " dm-destructive" : ""}`}
                    onClick={() => handleSelect(item.id)}
                    onMouseEnter={() => setActiveIndex(index)}
                  >
                    {item.label}
                  </button>
                </li>
              </React.Fragment>
            ))}
          </ul>
        )}

        <p className="dm-status" role="status" aria-live="polite">
          {status}
        </p>
      </div>
    </>
  );
}
```
