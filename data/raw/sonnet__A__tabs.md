```tsx
import React, { useRef, useState } from "react";

type TabId = "profile" | "settings" | "billing";

interface TabDef {
  id: TabId;
  label: string;
}

const TABS: TabDef[] = [
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
  { id: "billing", label: "Billing" },
];

const SAMPLE = {
  profile: {
    name: "Jordan Rivera",
    email: "jordan.rivera@example.com",
    role: "Product Designer",
    location: "Portland, OR",
    bio: "Designing accessible, human-centered products for over eight years.",
  },
  settings: [
    { id: "email-notifs", label: "Email notifications", defaultOn: true },
    { id: "dark-mode", label: "Dark mode", defaultOn: false },
    { id: "two-factor", label: "Two-factor authentication", defaultOn: true },
  ],
  billing: {
    plan: "Pro",
    price: "$19.00 / month",
    nextInvoice: "December 15, 2026",
    card: "Visa ending in 4242",
    invoices: [
      { id: "INV-1043", date: "Nov 15, 2026", amount: "$19.00" },
      { id: "INV-1021", date: "Oct 15, 2026", amount: "$19.00" },
      { id: "INV-0998", date: "Sep 15, 2026", amount: "$19.00" },
    ],
  },
};

export default function TabbedInterface(): JSX.Element {
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    profile: null,
    settings: null,
    billing: null,
  });
  const [toggles, setToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(SAMPLE.settings.map((s) => [s.id, s.defaultOn]))
  );

  const focusTab = (index: number) => {
    const tab = TABS[(index + TABS.length) % TABS.length];
    setActiveTab(tab.id);
    tabRefs.current[tab.id]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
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

  return (
    <div className="tabs-root">
      <style>{`
        .tabs-root {
          max-width: 640px;
          margin: 2rem auto;
          padding: 0 1rem;
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
          color: #1f2937;
        }
        .tabs-root h2 { margin: 0 0 1rem; font-size: 1.5rem; }
        .tabs-root h3 { margin: 0 0 0.75rem; font-size: 1.15rem; }
        .tabs-list {
          display: flex;
          gap: 0.25rem;
          border-bottom: 2px solid #d1d5db;
        }
        .tabs-tab {
          appearance: none;
          background: transparent;
          border: none;
          border-bottom: 3px solid transparent;
          margin-bottom: -2px;
          padding: 0.75rem 1.25rem;
          font: inherit;
          font-weight: 600;
          color: #374151;
          cursor: pointer;
        }
        .tabs-tab:hover { background: #f3f4f6; }
        .tabs-tab[aria-selected="true"] {
          color: #1d4ed8;
          border-bottom-color: #1d4ed8;
        }
        .tabs-tab:focus-visible {
          outline: 3px solid #1d4ed8;
          outline-offset: -3px;
          border-radius: 4px;
        }
        .tabs-panel {
          padding: 1.5rem 0.25rem;
          line-height: 1.5;
        }
        .tabs-panel:focus-visible {
          outline: 3px solid #1d4ed8;
          outline-offset: 2px;
        }
        .tabs-dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.5rem 1.5rem; margin: 0; }
        .tabs-dl dt { font-weight: 600; }
        .tabs-dl dd { margin: 0; }
        .tabs-toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid #e5e7eb;
        }
        .tabs-toggle-row label { display: flex; align-items: center; gap: 0.75rem; cursor: pointer; width: 100%; }
        .tabs-toggle-row input { width: 1.25rem; height: 1.25rem; accent-color: #1d4ed8; }
        .tabs-toggle-row input:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
        .tabs-table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
        .tabs-table caption { text-align: left; font-weight: 600; padding-bottom: 0.5rem; }
        .tabs-table th, .tabs-table td { text-align: left; padding: 0.5rem; border-bottom: 1px solid #e5e7eb; }
        .tabs-table th { background: #f3f4f6; }
      `}</style>

      <h2 id="tabs-heading">Account</h2>

      <div className="tabs-list" role="tablist" aria-labelledby="tabs-heading">
        {TABS.map((tab, i) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              className="tabs-tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {TABS.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          className="tabs-panel"
          tabIndex={0}
          hidden={activeTab !== tab.id}
        >
          {tab.id === "profile" && (
            <section>
              <h3>Profile</h3>
              <dl className="tabs-dl">
                <dt>Name</dt>
                <dd>{SAMPLE.profile.name}</dd>
                <dt>Email</dt>
                <dd>{SAMPLE.profile.email}</dd>
                <dt>Role</dt>
                <dd>{SAMPLE.profile.role}</dd>
                <dt>Location</dt>
                <dd>{SAMPLE.profile.location}</dd>
                <dt>Bio</dt>
                <dd>{SAMPLE.profile.bio}</dd>
              </dl>
            </section>
          )}

          {tab.id === "settings" && (
            <section>
              <h3>Settings</h3>
              {SAMPLE.settings.map((s) => (
                <div className="tabs-toggle-row" key={s.id}>
                  <label htmlFor={s.id}>
                    <input
                      id={s.id}
                      type="checkbox"
                      checked={toggles[s.id]}
                      onChange={(e) =>
                        setToggles((prev) => ({ ...prev, [s.id]: e.target.checked }))
                      }
                    />
                    <span>{s.label}</span>
                  </label>
                </div>
              ))}
            </section>
          )}

          {tab.id === "billing" && (
            <section>
              <h3>Billing</h3>
              <dl className="tabs-dl">
                <dt>Plan</dt>
                <dd>{SAMPLE.billing.plan}</dd>
                <dt>Price</dt>
                <dd>{SAMPLE.billing.price}</dd>
                <dt>Next invoice</dt>
                <dd>{SAMPLE.billing.nextInvoice}</dd>
                <dt>Payment method</dt>
                <dd>{SAMPLE.billing.card}</dd>
              </dl>
              <table className="tabs-table">
                <caption>Recent invoices</caption>
                <thead>
                  <tr>
                    <th scope="col">Invoice</th>
                    <th scope="col">Date</th>
                    <th scope="col">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE.billing.invoices.map((inv) => (
                    <tr key={inv.id}>
                      <td>{inv.id}</td>
                      <td>{inv.date}</td>
                      <td>{inv.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      ))}
    </div>
  );
}
```
