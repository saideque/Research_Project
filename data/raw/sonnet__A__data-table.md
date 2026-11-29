```tsx
import React, { useMemo, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  signupDate: string; // ISO yyyy-mm-dd
};

type SortKey = "name" | "email" | "role" | "signupDate";
type SortDirection = "asc" | "desc";

const USERS: User[] = [
  { id: 1, name: "Amara Okafor", email: "amara.okafor@example.com", role: "Admin", signupDate: "2022-03-14" },
  { id: 2, name: "Liam Chen", email: "liam.chen@example.com", role: "Editor", signupDate: "2023-07-02" },
  { id: 3, name: "Sofia Rossi", email: "sofia.rossi@example.com", role: "Viewer", signupDate: "2021-11-23" },
  { id: 4, name: "Noah Johnson", email: "noah.johnson@example.com", role: "Editor", signupDate: "2024-01-09" },
  { id: 5, name: "Priya Patel", email: "priya.patel@example.com", role: "Admin", signupDate: "2020-05-30" },
  { id: 6, name: "Mateo García", email: "mateo.garcia@example.com", role: "Viewer", signupDate: "2023-02-18" },
  { id: 7, name: "Hannah Müller", email: "hannah.mueller@example.com", role: "Editor", signupDate: "2022-09-05" },
  { id: 8, name: "Yuki Tanaka", email: "yuki.tanaka@example.com", role: "Viewer", signupDate: "2024-06-21" },
];

const COLUMNS: { key: SortKey; label: string }[] = [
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

function formatDate(iso: string): string {
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`));
}

function compareUsers(a: User, b: User, key: SortKey): number {
  if (key === "signupDate") {
    // ISO dates sort correctly as strings
    return a.signupDate < b.signupDate ? -1 : a.signupDate > b.signupDate ? 1 : 0;
  }
  return a[key].localeCompare(b[key], undefined, { sensitivity: "base" });
}

export default function DataTable(): React.ReactElement {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const sortedUsers = useMemo(() => {
    const factor = sortDirection === "asc" ? 1 : -1;
    return [...USERS].sort((a, b) => {
      const result = compareUsers(a, b, sortKey) * factor;
      // Stable tie-breaker so equal values keep a predictable order
      return result !== 0 ? result : a.id - b.id;
    });
  }, [sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  };

  const activeLabel = COLUMNS.find((c) => c.key === sortKey)?.label ?? "";
  const statusMessage = `Table sorted by ${activeLabel}, ${
    sortDirection === "asc" ? "ascending" : "descending"
  }.`;

  return (
    <div className="users-table-wrapper">
      <style>{`
        .users-table-wrapper {
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          color: #1f2937;
          max-width: 860px;
          margin: 2rem auto;
          padding: 0 1rem;
        }
        .users-table-scroll {
          overflow-x: auto;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: #ffffff;
        }
        .users-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.95rem;
        }
        .users-table caption {
          text-align: left;
          font-size: 1.25rem;
          font-weight: 700;
          padding: 0 0 0.75rem 0;
          caption-side: top;
        }
        .users-table th,
        .users-table td {
          text-align: left;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e5e7eb;
          white-space: nowrap;
        }
        .users-table thead th {
          background: #f3f4f6;
          padding: 0;
        }
        .users-table tbody tr:last-child th,
        .users-table tbody tr:last-child td {
          border-bottom: none;
        }
        .users-table tbody tr:nth-child(even) {
          background: #f9fafb;
        }
        .users-table tbody tr:hover {
          background: #eef2ff;
        }
        .users-table tbody th {
          font-weight: 600;
        }
        .sort-button {
          all: unset;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          width: 100%;
          padding: 0.75rem 1rem;
          font-weight: 700;
          color: #111827;
          cursor: pointer;
        }
        .sort-button:hover {
          background: #e5e7eb;
        }
        .sort-button:focus-visible {
          outline: 3px solid #1d4ed8;
          outline-offset: -3px;
        }
        .sort-indicator {
          display: inline-block;
          min-width: 1em;
          text-align: center;
          color: #374151;
          font-size: 0.85em;
        }
        .visually-hidden {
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
        .role-badge {
          display: inline-block;
          padding: 0.15rem 0.6rem;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 600;
          background: #e0e7ff;
          color: #312e81;
        }
      `}</style>

      <div className="users-table-scroll">
        <table className="users-table">
          <caption>Users</caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const isActive = col.key === sortKey;
                const ariaSort: React.AriaAttributes["aria-sort"] = isActive
                  ? sortDirection === "asc"
                    ? "ascending"
                    : "descending"
                  : "none";
                return (
                  <th key={col.key} scope="col" aria-sort={ariaSort}>
                    <button
                      type="button"
                      className="sort-button"
                      onClick={() => handleSort(col.key)}
                    >
                      <span>{col.label}</span>
                      <span className="sort-indicator" aria-hidden="true">
                        {isActive ? (sortDirection === "asc" ? "▲" : "▼") : "↕"}
                      </span>
                      <span className="visually-hidden">
                        {isActive
                          ? `, sorted ${sortDirection === "asc" ? "ascending" : "descending"}. Activate to reverse.`
                          : ", not sorted. Activate to sort ascending."}
                      </span>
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
                <td>
                  <span className="role-badge">{user.role}</span>
                </td>
                <td>
                  <time dateTime={user.signupDate}>{formatDate(user.signupDate)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="visually-hidden" role="status" aria-live="polite">
        {statusMessage}
      </div>
    </div>
  );
}
```
