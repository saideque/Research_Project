```tsx
import { useMemo, useState, type CSSProperties } from "react";

type Role = "Admin" | "Editor" | "Viewer";

interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  signupDate: string; // ISO date, YYYY-MM-DD
}

type SortKey = "name" | "email" | "role" | "signupDate";
type SortDirection = "asc" | "desc";

const USERS: User[] = [
  { id: 1, name: "Alice Johnson", email: "alice.johnson@example.com", role: "Admin", signupDate: "2021-03-15" },
  { id: 2, name: "Bob Smith", email: "bob.smith@example.com", role: "Editor", signupDate: "2022-07-01" },
  { id: 3, name: "Carla Mendes", email: "carla.mendes@example.com", role: "Viewer", signupDate: "2020-11-23" },
  { id: 4, name: "David Chen", email: "david.chen@example.com", role: "Editor", signupDate: "2023-01-09" },
  { id: 5, name: "Eva Muller", email: "eva.muller@example.com", role: "Viewer", signupDate: "2021-09-30" },
  { id: 6, name: "Farid Khan", email: "farid.khan@example.com", role: "Admin", signupDate: "2019-05-12" },
  { id: 7, name: "Grace Okafor", email: "grace.okafor@example.com", role: "Viewer", signupDate: "2024-02-18" },
  { id: 8, name: "Hiro Tanaka", email: "hiro.tanaka@example.com", role: "Editor", signupDate: "2022-12-04" },
];

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "signupDate", label: "Signup date" },
];

const ROLE_RANK: Record<Role, number> = { Admin: 0, Editor: 1, Viewer: 2 };

function compareUsers(a: User, b: User, key: SortKey): number {
  if (key === "role") return ROLE_RANK[a.role] - ROLE_RANK[b.role];
  if (key === "signupDate") return a.signupDate.localeCompare(b.signupDate);
  return a[key].localeCompare(b[key], undefined, { sensitivity: "base" });
}

const styles: Record<string, CSSProperties> = {
  wrapper: {
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    padding: 16,
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 14,
    color: "#0f172a",
  },
  caption: {
    captionSide: "top",
    textAlign: "left",
    padding: "0 0 8px",
    color: "#475569",
    fontSize: 13,
  },
  th: {
    textAlign: "left",
    borderBottom: "2px solid #cbd5e1",
    padding: 0,
    background: "#f8fafc",
  },
  headerButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "10px 12px",
    border: "none",
    background: "transparent",
    font: "inherit",
    fontWeight: 600,
    textAlign: "left",
    cursor: "pointer",
    color: "inherit",
  },
  td: {
    padding: "10px 12px",
    borderBottom: "1px solid #e2e8f0",
  },
};

export default function UserTable() {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [direction, setDirection] = useState<SortDirection>("asc");

  const rows = useMemo(() => {
    const sorted = [...USERS].sort((a, b) => compareUsers(a, b, sortKey));
    return direction === "asc" ? sorted : sorted.reverse();
  }, [sortKey, direction]);

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setDirection("asc");
    }
  };

  const ariaSort = (key: SortKey): "ascending" | "descending" | "none" => {
    if (key !== sortKey) return "none";
    return direction === "asc" ? "ascending" : "descending";
  };

  const indicator = (key: SortKey): string => {
    if (key !== sortKey) return "↕";
    return direction === "asc" ? "▲" : "▼";
  };

  const sortedLabel = COLUMNS.find((c) => c.key === sortKey)?.label ?? "";

  return (
    <div style={styles.wrapper}>
      <style>{`
        .user-table-header-btn:focus-visible {
          outline: 2px solid #2563eb;
          outline-offset: -2px;
        }
        .user-table-row:hover td {
          background: #f1f5f9;
        }
      `}</style>
      <table style={styles.table}>
        <caption style={styles.caption}>
          Users, sorted by {sortedLabel} ({direction === "asc" ? "ascending" : "descending"})
        </caption>
        <thead>
          <tr>
            {COLUMNS.map(({ key, label }) => (
              <th key={key} scope="col" aria-sort={ariaSort(key)} style={styles.th}>
                <button
                  type="button"
                  className="user-table-header-btn"
                  onClick={() => handleSort(key)}
                  style={styles.headerButton}
                >
                  <span>{label}</span>
                  <span aria-hidden="true">{indicator(key)}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((user) => (
            <tr key={user.id} className="user-table-row">
              <td style={styles.td}>{user.name}</td>
              <td style={styles.td}>{user.email}</td>
              <td style={styles.td}>{user.role}</td>
              <td style={styles.td}>{user.signupDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```
