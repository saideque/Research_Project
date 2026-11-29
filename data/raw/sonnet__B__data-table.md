```tsx
import React, { useId, useMemo, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  signupDate: string; // ISO 8601 (YYYY-MM-DD)
};

type SortKey = "name" | "email" | "role" | "signupDate";
type SortDirection = "ascending" | "descending";

const SAMPLE_USERS: User[] = [
  { id: 1, name: "Amara Okafor", email: "amara.okafor@example.com", role: "Administrator", signupDate: "2023-01-15" },
  { id: 2, name: "Ben Carter", email: "ben.carter@example.com", role: "Editor", signupDate: "2023-03-02" },
  { id: 3, name: "Chiara Rossi", email: "chiara.rossi@example.com", role: "Viewer", signupDate: "2022-11-28" },
  { id: 4, name: "Daniel Kim", email: "daniel.kim@example.com", role: "Editor", signupDate: "2024-02-09" },
  { id: 5, name: "Elena Petrova", email: "elena.petrova@example.com", role: "Administrator", signupDate: "2021-07-21" },
  { id: 6, name: "Farid Haddad", email: "farid.haddad@example.com", role: "Viewer", signupDate: "2024-06-30" },
  { id: 7, name: "Grace Liu", email: "grace.liu@example.com", role: "Moderator", signupDate: "2022-05-12" },
  { id: 8, name: "Hiro Tanaka", email: "hiro.tanaka@example.com", role: "Moderator", signupDate: "2023-09-18" },
];

const COLUMNS: { key: SortKey; label: string }[] = [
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

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return dateFormatter.format(new Date(Date.UTC(y, m - 1, d)));
}

function compareUsers(a: User, b: User, key: SortKey): number {
  const result =
    key === "signupDate"
      ? a.signupDate < b.signupDate
        ? -1
        : a.signupDate > b.signupDate
        ? 1
        : 0
      : collator.compare(a[key], b[key]);
  // Stable tie-breakers so equal values keep a predictable order
  return result !== 0 ? result : collator.compare(a.name, b.name) || a.id - b.id;
}

const STYLES = `
.udt-wrapper {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #1a1a1a;
  background: #ffffff;
  max-width: 960px;
  margin: 0 auto;
  padding: 16px;
  line-height: 1.5;
}
.udt-heading {
  font-size: 1.5rem;
  margin: 0 0 4px;
}
.udt-instructions {
  margin: 0 0 16px;
  color: #404040;
}
.udt-scroll {
  overflow-x: auto;
  border: 1px solid #767676;
  border-radius: 6px;
}
.udt-scroll:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: 2px;
}
.udt-table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  font-size: 1rem;
}
.udt-caption {
  text-align: left;
  padding: 12px 16px;
  font-weight: 600;
  background: #ffffff;
  border-bottom: 1px solid #767676;
}
.udt-table th,
.udt-table td {
  text-align: left;
  padding: 0;
  border-bottom: 1px solid #c8c8c8;
  vertical-align: middle;
}
.udt-table thead th {
  background: #eef1f6;
  border-bottom: 2px solid #1a1a1a;
}
.udt-table thead th[aria-sort="ascending"],
.udt-table thead th[aria-sort="descending"] {
  background: #dce6f7;
}
.udt-cell {
  padding: 12px 16px;
  display: block;
}
.udt-table tbody th {
  font-weight: 600;
}
.udt-table tbody tr:last-child th,
.udt-table tbody tr:last-child td {
  border-bottom: none;
}
.udt-sort-button {
  all: unset;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 44px;
  padding: 8px 16px;
  font: inherit;
  font-weight: 700;
  color: #1a1a1a;
  cursor: pointer;
}
.udt-sort-button:hover {
  text-decoration: underline;
  background: rgba(11, 87, 208, 0.1);
}
.udt-sort-button:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: -3px;
  background: #ffffff;
}
.udt-sort-icon {
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  flex-shrink: 0;
}
.udt-sort-icon svg {
  display: block;
  width: 10px;
  height: 6px;
  fill: #6b6b6b;
}
.udt-sort-icon svg.udt-active {
  fill: #1a1a1a;
}
.udt-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@media (forced-colors: active) {
  .udt-sort-icon svg { fill: CanvasText; }
  .udt-sort-button:focus-visible,
  .udt-scroll:focus-visible { outline: 3px solid Highlight; }
}
`;

function SortIcon({ direction }: { direction: SortDirection | null }) {
  return (
    <span className="udt-sort-icon" aria-hidden="true">
      <svg viewBox="0 0 10 6" focusable="false" className={direction === "ascending" ? "udt-active" : undefined}>
        <path d="M5 0L10 6H0z" />
      </svg>
      <svg viewBox="0 0 10 6" focusable="false" className={direction === "descending" ? "udt-active" : undefined}>
        <path d="M0 0H10L5 6z" />
      </svg>
    </span>
  );
}

export default function UserDataTable() {
  const uid = useId();
  const headingId = `${uid}-heading`;
  const descId = `${uid}-desc`;

  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const rows = useMemo(() => {
    if (!sort) return SAMPLE_USERS;
    const sorted = [...SAMPLE_USERS].sort((a, b) => compareUsers(a, b, sort.key));
    return sort.direction === "ascending" ? sorted : sorted.reverse();
  }, [sort]);

  const handleSort = (key: SortKey, label: string) => {
    const direction: SortDirection =
      sort && sort.key === key && sort.direction === "ascending" ? "descending" : "ascending";
    setSort({ key, direction });
    setAnnouncement(`Table sorted by ${label}, ${direction}.`);
  };

  return (
    <div className="udt-wrapper">
      <style>{STYLES}</style>

      <h2 id={headingId} className="udt-heading">
        Users
      </h2>
      <p id={descId} className="udt-instructions">
        Select a column header button to sort the table by that column. Select it again to reverse the order.
      </p>

      {/* Polite live region announces sort changes to screen reader users */}
      <div role="status" aria-live="polite" aria-atomic="true" className="udt-visually-hidden">
        {announcement}
      </div>

      {/* Scrollable region is focusable so keyboard users can scroll it when content overflows (reflow) */}
      <div className="udt-scroll" role="region" aria-labelledby={headingId} tabIndex={0}>
        <table className="udt-table" aria-describedby={descId}>
          <caption className="udt-caption">
            Registered users, {rows.length} rows
            {sort
              ? `, sorted by ${COLUMNS.find((c) => c.key === sort.key)?.label} (${sort.direction})`
              : ", unsorted"}
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const isSorted = sort?.key === col.key;
                const direction = isSorted ? sort!.direction : null;
                return (
                  <th key={col.key} scope="col" aria-sort={direction ?? undefined}>
                    <button
                      type="button"
                      className="udt-sort-button"
                      onClick={() => handleSort(col.key, col.label)}
                    >
                      <span>{col.label}</span>
                      <SortIcon direction={direction} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((user) => (
              <tr key={user.id}>
                <th scope="row">
                  <span className="udt-cell">{user.name}</span>
                </th>
                <td>
                  <span className="udt-cell">{user.email}</span>
                </td>
                <td>
                  <span className="udt-cell">{user.role}</span>
                </td>
                <td>
                  <span className="udt-cell">
                    <time dateTime={user.signupDate}>{formatDate(user.signupDate)}</time>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```
