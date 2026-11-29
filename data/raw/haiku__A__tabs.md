```tsx
import React, { useRef, useState, KeyboardEvent } from "react";

type TabId = "profile" | "settings" | "billing";

const TABS: { id: TabId; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
  { id: "billing", label: "Billing" },
];

const sampleProfile = {
  name: "Alex Morgan",
  email: "alex.morgan@example.com",
  role: "Product Designer",
  location: "Lisbon, Portugal",
  bio: "Designs calm, accessible interfaces for small teams.",
};

const sampleSettings = [
  { id: "emailNotifications", label: "Email notifications", enabled: true },
  { id: "weeklyDigest", label: "Weekly digest", enabled: false },
  { id: "twoFactor", label: "Two-factor authentication", enabled: true },
  { id: "publicProfile", label: "Public profile", enabled: false },
];

const sampleBilling = {
  plan: "Pro (annual)",
  price: "$96 per year",
  nextInvoice: "2027-01-15",
  paymentMethod: "Visa ending in 4242",
  invoices: [
    { id: "INV-1042", date: "2026-01-15", amount: "$96.00", status: "Paid" },
    { id: "INV-0911", date: "2025-01-15", amount: "$96.00", status: "Paid" },
  ],
};

const styles = `
  .tabs-root { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; max-width: 640px; margin: 2rem auto; padding: 0 1rem; color: #1f2937; }
  .tabs-list { display: flex; gap: 0.25rem; border-bottom: 2px solid #e5e7eb; }
  .tabs-tab { background: none; border: none; padding: 0.75rem 1.25rem; font: inherit; font-weight: 600; color: #6b7280; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; }
  .tabs-tab:hover { color: #111827; }
  .tabs-tab[aria-selected="true"] { color: #1d4ed8; border-bottom-color: #1d4ed8; }
  .tabs-tab:focus-visible, .tabs-panel:focus-visible, .tabs-check input:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; border-radius: 4px; }
  .tabs-panel { padding: 1.5rem 0.25rem; }
  .tabs-panel h2 { margin: 0 0 1rem; font-size: 1.25rem; }
  .tabs-dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.5rem 1.25rem; margin: 0; }
  .tabs-dl dt { font-weight: 600; color: #4b5563; }
  .tabs-dl dd { margin: 0; }
  .tabs-check { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid #f3f4f6; }
  .tabs-check input { width: 1.1rem; height: 1.1rem; cursor: pointer; }
  .tabs-table { width: 100%; border-collapse: collapse; margin-top: 1rem; font-size: 0.95rem; }
  .tabs-table th, .tabs-table td { text-align: left; padding: 0.5rem; border-bottom: 1px solid #f3f4f6; }
  .tabs-badge { display: inline-block; padding: 0.1rem 0.5rem; border-radius: 999px; background: #dcfce7; color: #166534; font-size: 0.8rem; font-weight: 600; }
  @media (prefers-color-scheme: dark) {
    .tabs-root { color: #e5e7eb; }
    .tabs-list { border-bottom-color: #374151; }
    .tabs-tab { color: #9ca3af; }
    .tabs-tab:hover { color: #f9fafb; }
    .tabs-tab[aria-selected="true"] { color: #93c5fd; border-bottom-color: #93c5fd; }
    .tabs-dl dt { color: #9ca3af; }
    .tabs-check, .tabs-table th, .tabs-table td { border-bottom-color: #1f2937; }
  }
`;

export default function TabbedInterface() {
  const [active, setActive] = useState<TabId>("profile");
  const [settings, setSettings] = useState(sampleSettings);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    profile: null,
    settings: null,
    billing: null,
  });

  const focusTab = (index: number) => {
    const next = TABS[(index + TABS.length) % TABS.length];
    setActive(next.id);
    tabRefs.current[next.id]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.findIndex((t) => t.id === active);
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        focusTab(index + 1);
        break;
      case "ArrowLeft":
        e.preventDefault();
        focusTab(index - 1);
        break;
      case "Home":
        e.preventDefault();
        focusTab(0);
        break;
      case "End":
        e.preventDefault();
        focusTab(TABS.length - 1);
        break;
    }
  };

  const toggleSetting = (id: string) =>
    setSettings((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );

  const renderPanel = () => {
    switch (active) {
      case "profile":
        return (
          <>
            <h2>Profile</h2>
            <dl className="tabs-dl">
              <dt>Name</dt>
              <dd>{sampleProfile.name}</dd>
              <dt>Email</dt>
              <dd>{sampleProfile.email}</dd>
              <dt>Role</dt>
              <dd>{sampleProfile.role}</dd>
              <dt>Location</dt>
              <dd>{sampleProfile.location}</dd>
              <dt>Bio</dt>
              <dd>{sampleProfile.bio}</dd>
            </dl>
          </>
        );
      case "settings":
        return (
          <>
            <h2>Settings</h2>
            {settings.map((s) => (
              <label key={s.id} className="tabs-check" htmlFor={s.id}>
                <span>{s.label}</span>
                <input
                  id={s.id}
                  type="checkbox"
                  checked={s.enabled}
                  onChange={() => toggleSetting(s.id)}
                />
              </label>
            ))}
          </>
        );
      case "billing":
        return (
          <>
            <h2>Billing</h2>
            <dl className="tabs-dl">
              <dt>Plan</dt>
              <dd>{sampleBilling.plan}</dd>
              <dt>Price</dt>
              <dd>{sampleBilling.price}</dd>
              <dt>Next invoice</dt>
              <dd>{sampleBilling.nextInvoice}</dd>
              <dt>Payment method</dt>
              <dd>{sampleBilling.paymentMethod}</dd>
            </dl>
            <table className="tabs-table">
              <caption style={{ textAlign: "left", fontWeight: 600, paddingBottom: "0.5rem" }}>
                Invoice history
              </caption>
              <thead>
                <tr>
                  <th scope="col">Invoice</th>
                  <th scope="col">Date</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {sampleBilling.invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td>{inv.id}</td>
                    <td>{inv.date}</td>
                    <td>{inv.amount}</td>
                    <td>
                      <span className="tabs-badge">{inv.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        );
    }
  };

  return (
    <div className="tabs-root">
      <style>{styles}</style>
      <div
        role="tablist"
        aria-label="Account sections"
        className="tabs-list"
        onKeyDown={handleKeyDown}
      >
        {TABS.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              role="tab"
              type="button"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              className="tabs-tab"
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        tabIndex={0}
        className="tabs-panel"
      >
        {renderPanel()}
      </div>
    </div>
  );
}
```
