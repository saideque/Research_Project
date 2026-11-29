// Reference component (hand-written, NOT study data): sortable table, buttons in headers + aria-sort.
import { useState } from 'react';

type Row = { name: string; email: string; role: string; date: string };
const ROWS: Row[] = [
  { name: 'Zoe', email: 'zoe@example.com', role: 'Admin', date: '2024-03-01' },
  { name: 'Adam', email: 'adam@example.com', role: 'Editor', date: '2023-11-12' },
  { name: 'Mia', email: 'mia@example.com', role: 'Viewer', date: '2025-01-20' },
  { name: 'Liam', email: 'liam@example.com', role: 'Editor', date: '2022-07-08' },
  { name: 'Ella', email: 'ella@example.com', role: 'Viewer', date: '2024-09-15' },
  { name: 'Noah', email: 'noah@example.com', role: 'Admin', date: '2023-02-27' },
  { name: 'Ivy', email: 'ivy@example.com', role: 'Viewer', date: '2025-05-03' },
  { name: 'Ben', email: 'ben@example.com', role: 'Editor', date: '2022-12-30' },
];
const COLS: [keyof Row, string][] = [['name', 'Name'], ['email', 'Email'], ['role', 'Role'], ['date', 'Signup date']];

export default function GoodTable() {
  const [key, setKey] = useState<keyof Row | null>(null);
  const [asc, setAsc] = useState(true);
  const rows = key ? [...ROWS].sort((a, b) => (asc ? 1 : -1) * a[key].localeCompare(b[key])) : ROWS;
  const sortBy = (k: keyof Row) => { setAsc(k === key ? !asc : true); setKey(k); };
  return (
    <table>
      <caption>Users</caption>
      <thead>
        <tr>
          {COLS.map(([k, label]) => (
            <th key={k} scope="col" aria-sort={key === k ? (asc ? 'ascending' : 'descending') : 'none'}>
              <button onClick={() => sortBy(k)} style={{ minHeight: 28 }}>{label}</button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.email}><td>{r.name}</td><td>{r.email}</td><td>{r.role}</td><td>{r.date}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
