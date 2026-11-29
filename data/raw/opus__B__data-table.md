```tsx
import React, { useEffect, useId, useMemo, useRef, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  /** ISO 8601 calendar date (YYYY-MM-DD) */
  signupDate: string;
};

type SortKey = "name" | "email" | "role" | "signupDate";
type SortDirection = "ascending" | "descending";

interface Column {
  key: SortKey;
  label: string;
}

const USERS: User[] = [
  { id: 1, name: "Amara Okafor", email: "amara.okafor@example.com", role: "Admin", signupDate: "2023-03-14" },
  { id: 2, name: "Benjamin Clarke", email: "ben.clarke@example.com", role: "Editor", signupDate: "2022-11-02" },
  { id: 3, name: "Chen Wei", email: "chen.wei@example.com", role: "Viewer", signupDate: "2024-01-22" },
  { id: 4, name: "Diana Morales", email: "diana.morales@example.com", role: "Editor", signupDate: "2023-07-09" },
  { id: 5, name: "Elias Johansson", email: "elias.johansson@example.com", role: "Viewer", signupDate: "2021-05-30" },
  { id: 6, name: "Fatima Rahman", email: "fatima.rahman@example.com", role: "Admin", signupDate: "2024-06-17" },
  { id: 7, name: "Gabriel Rossi", email: "gabriel.rossi@example.com", role: "Contributor", signupDate: "2022-02-11" },
  { id: 8, name: "Hana Suzuki", email: "hana.suzuki@example.com", role: "Viewer", signupDate: "2023-10-05" },
];

const COLUMNS: Column[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "signupDate", label: "Signup date" },
];

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function compareBy(key: SortKey, a: User, b: User): number {
  if (key === "signupDate") {
    return Date.parse(a.signupDate) - Date.parse(b.signupDate);
  }
  return collator.compare(a[key], b[key]);
}

function describeOrder(key: SortKey, direction: SortDirection): string {
  if (key === "signupDate") {
    return direction === "ascending" ? "oldest first" : "newest first";
  }
  return direction === "ascending" ? "A to Z" : "Z to A";
}

function SortIcon({ direction }: { direction: SortDirection | null }) {
  return (
    <svg
      className="ut-icon"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      {direction === "ascending" && <path d="M8 3l5.5 8h-11z" fill="currentColor" />}
      {direction === "descending" && <path d="M8 13L2.5 5h11z" fill="currentColor" />}
      {direction === null && (
        <>
          <path d="M8 1.5l4 5H4z" fill="currentColor" />
          <path d="M8 14.5l-4-5h8z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

const styles = `
.ut-root {
  box-sizing: border-box;
  max-width: 60rem;
  margin: 1.5rem auto;
  padding: 0 1rem;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: #1a1a1a;
  background: #ffffff;
}
.ut-root *, .ut-root *::before, .ut-root *::after { box-sizing: inherit; }

.ut-scroll {
  overflow-x: auto;
  border: 1px solid #6b7280;
  border-radius: 0.5rem;
  background: #ffffff;
}
.ut-scroll:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}

.ut-table {
  width: 100%;
  border-collapse: collapse;
}

.ut-caption {
  caption-side: top;
  text-align: left;
  padding: 1rem;
}
.ut-title {
  display: block;
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
}
.ut-hint {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.9375rem;
  color: #374151;
}

.ut-table thead th {
  padding: 0;
  text-align: left;
  vertical-align: bottom;
  background: #f3f4f6;
  border-bottom: 2px solid #374151;
  white-space: nowrap;
}

.ut-sort-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-height: 2.75rem;
  margin: 0;
  padding: 0.75rem 1rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #111827;
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.ut-sort-btn:hover {
  background: #e5e7eb;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.ut-sort-btn:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: -3px;
}
.ut-table thead th[aria-sort] .ut-sort-btn {
  background: #e0e7ff;
}
.ut-table thead th[aria-sort] .ut-sort-btn:hover {
  background: #c7d2fe;
}

.ut-icon {
  flex: none;
  width: 1rem;
  height: 1rem;
}

.ut-table tbody th,
.ut-table tbody td {
  padding: 0.75rem 1rem;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid #d1d5db;
  white-space: nowrap;
}
.ut-table tbody th {
  font-weight: 600;
}
.ut-table tbody tr:nth-child(even) {
  background: #f9fafb;
}
.ut-table tbody tr:last-child > * {
  border-bottom: 0;
}

.ut-status {
  margin: 0.75rem 0 0;
  font-size: 0.9375rem;
  color: #374151;
}

@media (forced-colors: active) {
  .ut-sort-btn:focus-visible,
  .ut-scroll:focus-visible {
    outline-color: Highlight;
  }
  .ut-table thead th[aria-sort] .ut-sort-btn {
    text-decoration: underline;
    text-decoration-thickness: 2px;
  }
}
`;

export default function UserTable() {
  const uid = useId();
  const titleId = `${uid}-title`;

  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("ascending");

  const scrollRef = useRef<HTMLDivElement>(null);
  const [isScrollable, setIsScrollable] = useState(false);

  // Make the scroll container keyboard-focusable only when it actually overflows,
  // so keyboard users can scroll it without adding a needless tab stop otherwise.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const check = () => setIsScrollable(el.scrollWidth > el.clientWidth + 1);
    check();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", check);
      return () => window.removeEventListener("resize", check);
    }

    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, []);

  const sortedUsers = useMemo(() => {
    const factor = sortDirection === "ascending" ? 1 : -1;
    return [...USERS].sort((a, b) => {
      const primary = compareBy(sortKey, a, b);
      if (primary !== 0) return primary * factor;
      // Stable, predictable tie-breaker (e.g. several users share a role).
      return collator.compare(a.name, b.name);
    });
  }, [sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    const nextDirection: SortDirection =
      key === sortKey && sortDirection === "ascending" ? "descending" : "ascending";
    setSortKey(key);
    setSortDirection(nextDirection);
  };

  const activeColumn = COLUMNS.find((c) => c.key === sortKey) ?? COLUMNS[0];
  const statusMessage = `Sorted by ${activeColumn.label}, ${sortDirection} (${describeOrder(
    sortKey,
    sortDirection
  )}).`;

  return (
    <div className="ut-root">
      <style>{styles}</style>

      <div
        ref={scrollRef}
        className="ut-scroll"
        role="region"
        aria-labelledby={titleId}
        tabIndex={isScrollable ? 0 : undefined}
      >
        <table className="ut-table">
          <caption className="ut-caption">
            <span id={titleId} className="ut-title">
              Registered users
            </span>
            <span className="ut-hint">
              Column headings are buttons. Select one to sort the table by that column; select it
              again to reverse the order.
            </span>
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((column) => {
                const isSorted = column.key === sortKey;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={isSorted ? sortDirection : undefined}
                  >
                    <button
                      type="button"
                      className="ut-sort-btn"
                      onClick={() => handleSort(column.key)}
                    >
                      <span>{column.label}</span>
                      <SortIcon direction={isSorted ? sortDirection : null} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedUsers.map((user) => (
              <tr key={user.id}>
                <th scope="row">{user.name}</th>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <time dateTime={user.signupDate}>
                    {dateFormatter.format(new Date(user.signupDate))}
                  </time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="ut-status" role="status" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </p>
    </div>
  );
}
```
