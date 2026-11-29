```tsx
import React, { useId, useMemo, useState } from "react";

type Role = "Admin" | "Editor" | "Viewer" | "Developer";

interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  signupDate: string; // ISO 8601 (yyyy-mm-dd), sorts correctly as a string
}

type SortKey = "name" | "email" | "role" | "signupDate";
type SortDirection = "ascending" | "descending";

interface SortState {
  key: SortKey;
  direction: SortDirection;
}

const USERS: User[] = [
  { id: 1, name: "Ada Lovelace", email: "ada@example.com", role: "Admin", signupDate: "2024-03-14" },
  { id: 2, name: "Grace Hopper", email: "grace@example.com", role: "Developer", signupDate: "2023-11-02" },
  { id: 3, name: "Alan Turing", email: "alan@example.com", role: "Editor", signupDate: "2025-01-22" },
  { id: 4, name: "Katherine Johnson", email: "katherine@example.com", role: "Viewer", signupDate: "2022-07-09" },
  { id: 5, name: "Linus Torvalds", email: "linus@example.com", role: "Developer", signupDate: "2024-09-30" },
  { id: 6, name: "Margaret Hamilton", email: "margaret@example.com", role: "Editor", signupDate: "2023-05-18" },
  { id: 7, name: "Tim Berners-Lee", email: "tim@example.com", role: "Viewer", signupDate: "2025-06-03" },
  { id: 8, name: "Barbara Liskov", email: "barbara@example.com", role: "Admin", signupDate: "2021-12-11" },
];

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "signupDate", label: "Signup date" },
];

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

function compareUsers(a: User, b: User, key: SortKey): number {
  if (key === "signupDate") {
    return a.signupDate.localeCompare(b.signupDate);
  }
  return collator.compare(a[key], b[key]);
}

const styles = `
  .user-table-root {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    color: #1a1a1a;
    background: #ffffff;
    padding: 16px;
  }
  .user-table-root .visually-hidden {
    position: absolute !important;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .user-table-root .table-caption {
    text-align: left;
    font-size: 1.125rem;
    font-weight: 600;
    margin: 0 0 12px 0;
  }
  .user-table-root .table-scroll {
    overflow-x: auto;
    border: 1px solid #767676;
    border-radius: 6px;
  }
  .user-table-root .table-scroll:focus-visible {
    outline: 3px solid #1d4ed8;
    outline-offset: 2px;
  }
  .user-table-root table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.95rem;
  }
  .user-table-root th,
  .user-table-root td {
    text-align: left;
    padding: 10px 14px;
    border-bottom: 1px solid #c6c6c6;
    vertical-align: middle;
  }
  .user-table-root thead th {
    background: #f0f0f0;
    padding: 0;
  }
  .user-table-root .sort-button {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 10px 14px;
    cursor: pointer;
    font: inherit;
    font-weight: 600;
    color: #1a1a1a;
  }
  .user-table-root .sort-button:hover {
    background: #e2e2e2;
  }
  .user-table-root .sort-button:focus-visible {
    outline: 3px solid #1d4ed8;
    outline-offset: -3px;
  }
  .user-table-root .sort-icon {
    font-size: 0.8em;
    color: #1a1a1a;
    flex: none;
  }
  .user-table-root tbody tr:nth-child(even) {
    background: #fafafa;
  }
`;

export default function UserDataTable() {
  const [sort, setSort] = useState<SortState | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const captionId = useId();

  const rows = useMemo(() => {
    if (!sort) return USERS;
    const sign = sort.direction === "ascending" ? 1 : -1;
    return [...USERS].sort(
      (a, b) => sign * compareUsers(a, b, sort.key) || a.id - b.id
    );
  }, [sort]);

  function handleSort(key: SortKey) {
    const direction: SortDirection =
      sort?.key === key && sort.direction === "ascending" ? "descending" : "ascending";
    setSort({ key, direction });
    const label = COLUMNS.find((c) => c.key === key)?.label ?? key;
    setAnnouncement(`Table sorted by ${label}, ${direction}.`);
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    return sort?.key === key ? sort.direction : "none";
  }

  function indicatorFor(key: SortKey): string {
    if (sort?.key !== key) return "↕"; // up-down arrow, neutral
    return sort.direction === "ascending" ? "▲" : "▼";
  }

  return (
    <div className="user-table-root">
      <style>{styles}</style>

      <p id={captionId} className="table-caption">
        Users
      </p>

      <div
        className="table-scroll"
        role="region"
        aria-labelledby={captionId}
        tabIndex={0}
      >
        <table>
          <caption className="visually-hidden">
            User list with 8 users. Activate a column header to sort by that column.
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th key={col.key} scope="col" aria-sort={ariaSortFor(col.key)}>
                  <button
                    type="button"
                    className="sort-button"
                    onClick={() => handleSort(col.key)}
                  >
                    <span>{col.label}</span>
                    <span className="sort-icon" aria-hidden="true">
                      {indicatorFor(col.key)}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((user) => (
              <tr key={user.id}>
                <th scope="row">{user.name}</th>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <time dateTime={user.signupDate}>{user.signupDate}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
```
