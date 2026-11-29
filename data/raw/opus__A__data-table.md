```tsx
import * as React from "react";

type Role = "Admin" | "Editor" | "Viewer";

interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  /** ISO 8601 date (YYYY-MM-DD) */
  signupDate: string;
}

type SortKey = "name" | "email" | "role" | "signupDate";
type SortDirection = "ascending" | "descending";

interface SortState {
  key: SortKey;
  direction: SortDirection;
}

const SAMPLE_USERS: User[] = [
  { id: 1, name: "Ava Thompson", email: "ava.thompson@example.com", role: "Admin", signupDate: "2023-03-14" },
  { id: 2, name: "Liam Chen", email: "liam.chen@example.com", role: "Editor", signupDate: "2024-01-22" },
  { id: 3, name: "Sofia Rossi", email: "sofia.rossi@example.com", role: "Viewer", signupDate: "2022-11-05" },
  { id: 4, name: "Noah Patel", email: "noah.patel@example.com", role: "Editor", signupDate: "2023-08-30" },
  { id: 5, name: "Emma Johansson", email: "emma.johansson@example.com", role: "Viewer", signupDate: "2024-05-09" },
  { id: 6, name: "Mateo García", email: "mateo.garcia@example.com", role: "Admin", signupDate: "2021-06-18" },
  { id: 7, name: "Hana Kobayashi", email: "hana.kobayashi@example.com", role: "Viewer", signupDate: "2023-12-01" },
  { id: 8, name: "Oliver Brown", email: "oliver.brown@example.com", role: "Editor", signupDate: "2022-02-27" },
];

const COLUMNS: ReadonlyArray<{ key: SortKey; label: string }> = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "signupDate", label: "Signup date" },
];

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

function compareUsers(a: User, b: User, key: SortKey): number {
  if (key === "signupDate") {
    return Date.parse(a.signupDate) - Date.parse(b.signupDate);
  }
  return collator.compare(a[key], b[key]);
}

function SortIcon({ direction }: { direction: SortDirection | null }) {
  const upOpacity = direction === "ascending" ? 1 : direction === null ? 0.35 : 0.15;
  const downOpacity = direction === "descending" ? 1 : direction === null ? 0.35 : 0.15;

  return (
    <svg
      className="udt-sort-icon"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 1 L10 5 H2 Z" opacity={upOpacity} />
      <path d="M6 11 L2 7 H10 Z" opacity={downOpacity} />
    </svg>
  );
}

const styles = `
.udt {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #1f2937;
  max-width: 960px;
  margin: 24px auto;
  padding: 0 16px;
}
.udt-scroll {
  overflow-x: auto;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #ffffff;
}
.udt-scroll:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}
.udt-table {
  width: 100%;
  min-width: 600px;
  border-collapse: collapse;
  font-size: 0.9375rem;
  line-height: 1.4;
}
.udt-caption {
  caption-side: top;
  text-align: left;
  font-size: 1.125rem;
  font-weight: 600;
  padding: 12px 16px;
}
.udt-th {
  padding: 0;
  text-align: left;
  background: #f3f4f6;
  border-bottom: 1px solid #d1d5db;
  white-space: nowrap;
}
.udt-sort-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin: 0;
  padding: 10px 16px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.udt-sort-btn:hover {
  background: #e5e7eb;
}
.udt-sort-btn:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: -3px;
}
.udt-sort-icon {
  flex-shrink: 0;
}
.udt-table td,
.udt-row-header {
  padding: 10px 16px;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
  vertical-align: middle;
}
.udt-row-header {
  font-weight: 500;
}
.udt-table tbody tr:nth-child(even) {
  background: #f9fafb;
}
.udt-table tbody tr:last-child td,
.udt-table tbody tr:last-child .udt-row-header {
  border-bottom: 0;
}
.udt-table a {
  color: #1d4ed8;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.udt-table a:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
  border-radius: 2px;
}
.udt-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.8125rem;
  font-weight: 600;
  border: 1px solid transparent;
}
.udt-badge--admin {
  background: #ede9fe;
  color: #5b21b6;
}
.udt-badge--editor {
  background: #dbeafe;
  color: #1e40af;
}
.udt-badge--viewer {
  background: #f3f4f6;
  color: #374151;
  border-color: #d1d5db;
}
.udt-sr-only {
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
@media (forced-colors: active) {
  .udt-sort-btn:focus-visible,
  .udt-scroll:focus-visible {
    outline-color: Highlight;
  }
}
`;

export default function UserDataTable() {
  const [sort, setSort] = React.useState<SortState>({ key: "name", direction: "ascending" });
  const [announcement, setAnnouncement] = React.useState("");
  const captionId = React.useId();

  const sortedUsers = React.useMemo(() => {
    const factor = sort.direction === "ascending" ? 1 : -1;
    return [...SAMPLE_USERS].sort(
      (a, b) => compareUsers(a, b, sort.key) * factor || a.id - b.id
    );
  }, [sort]);

  const handleSort = (key: SortKey) => {
    const direction: SortDirection =
      sort.key === key && sort.direction === "ascending" ? "descending" : "ascending";
    setSort({ key, direction });

    const label = COLUMNS.find((column) => column.key === key)?.label ?? key;
    setAnnouncement(`Table sorted by ${label}, ${direction}.`);
  };

  return (
    <div className="udt">
      <style>{styles}</style>

      <div className="udt-scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
        <table className="udt-table">
          <caption id={captionId} className="udt-caption">
            Users
            <span className="udt-sr-only">, sortable: select a column header to sort</span>
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((column) => {
                const isActive = sort.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className="udt-th"
                    aria-sort={isActive ? sort.direction : undefined}
                  >
                    <button
                      type="button"
                      className="udt-sort-btn"
                      onClick={() => handleSort(column.key)}
                    >
                      <span>{column.label}</span>
                      <SortIcon direction={isActive ? sort.direction : null} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedUsers.map((user) => (
              <tr key={user.id}>
                <th scope="row" className="udt-row-header">
                  {user.name}
                </th>
                <td>
                  <a href={`mailto:${user.email}`}>{user.email}</a>
                </td>
                <td>
                  <span className={`udt-badge udt-badge--${user.role.toLowerCase()}`}>
                    {user.role}
                  </span>
                </td>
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

      <p className="udt-sr-only" role="status">
        {announcement}
      </p>
    </div>
  );
}
```
