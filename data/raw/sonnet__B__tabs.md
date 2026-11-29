```tsx
import React, { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

type TabKey = "profile" | "settings" | "billing";

interface TabDef {
  key: TabKey;
  label: string;
  /**
   * APG: a tabpanel should be in the Tab sequence (tabIndex=0) when it does
   * not begin with a focusable element, so keyboard users can reach its content.
   */
  panelNeedsTabStop: boolean;
}

const TABS: TabDef[] = [
  { key: "profile", label: "Profile", panelNeedsTabStop: true },
  { key: "settings", label: "Settings", panelNeedsTabStop: false },
  { key: "billing", label: "Billing", panelNeedsTabStop: false },
];

const SAMPLE_PROFILE = {
  name: "Alex Morgan",
  email: "alex.morgan@example.com",
  role: "Product Designer",
  location: "Lisbon, Portugal",
  memberSince: "2021-03-14",
  bio: "Alex designs accessible interfaces and leads the design systems team.",
};

const SAMPLE_INVOICES = [
  { id: "INV-1042", date: "2026-11-01", description: "Pro plan, monthly", amount: "$24.00", status: "Paid" },
  { id: "INV-1031", date: "2026-10-01", description: "Pro plan, monthly", amount: "$24.00", status: "Paid" },
  { id: "INV-1019", date: "2026-09-01", description: "Pro plan, monthly", amount: "$24.00", status: "Paid" },
];

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "pt", label: "Portuguese" },
  { value: "es", label: "Spanish" },
];

function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function TabbedInterface() {
  const baseId = useId();
  const [activeKey, setActiveKey] = useState<TabKey>("profile");
  const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({
    profile: null,
    settings: null,
    billing: null,
  });

  // Settings state lives here so it persists when switching tabs.
  const [emailNotes, setEmailNotes] = useState(true);
  const [smsNotes, setSmsNotes] = useState(false);
  const [twoFactor, setTwoFactor] = useState(true);
  const [language, setLanguage] = useState("en");
  const [saveMessage, setSaveMessage] = useState("");

  const tabId = (key: TabKey) => `${baseId}-tab-${key}`;
  const panelId = (key: TabKey) => `${baseId}-panel-${key}`;
  const headingId = `${baseId}-heading`;

  const activate = (key: TabKey, moveFocus: boolean) => {
    setActiveKey(key);
    if (moveFocus) {
      tabRefs.current[key]?.focus();
    }
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = TABS.findIndex((t) => t.key === activeKey);
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const nextKeyName = isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKeyName = isRtl ? "ArrowRight" : "ArrowLeft";
    let nextIndex: number | null = null;

    switch (event.key) {
      case nextKeyName:
        nextIndex = (currentIndex + 1) % TABS.length;
        break;
      case prevKeyName:
        nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = TABS.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    activate(TABS[nextIndex].key, true);
  };

  const onSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveMessage("Settings saved.");
  };

  const clearSaveMessage = () => {
    if (saveMessage) setSaveMessage("");
  };

  return (
    <section className="acct-root" aria-labelledby={headingId}>
      <style>{`
        .acct-root {
          --acct-text: #1a1a1a;
          --acct-muted: #4a4a4a;
          --acct-bg: #ffffff;
          --acct-surface: #f5f7fa;
          --acct-border: #6b6b6b;
          --acct-divider: #c9ced6;
          --acct-accent: #0b5cad;
          --acct-accent-text: #ffffff;
          --acct-success: #14532d;
          max-width: 48rem;
          margin: 1.5rem auto;
          padding: 0 1rem;
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
          font-size: 1rem;
          line-height: 1.5;
          color: var(--acct-text);
          background: var(--acct-bg);
        }
        .acct-root *, .acct-root *::before, .acct-root *::after { box-sizing: border-box; }
        .acct-title { margin: 0 0 1rem; font-size: 1.5rem; line-height: 1.3; }
        .acct-tablist {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
          border-bottom: 2px solid var(--acct-border);
        }
        .acct-tab {
          appearance: none;
          min-height: 44px;
          min-width: 44px;
          padding: 0.5rem 1.25rem;
          margin: 0 0 -2px;
          font: inherit;
          font-weight: 600;
          color: var(--acct-text);
          background: transparent;
          border: 2px solid transparent;
          border-bottom: 4px solid transparent;
          border-radius: 6px 6px 0 0;
          cursor: pointer;
        }
        .acct-tab:hover { background: var(--acct-surface); }
        .acct-tab[aria-selected="true"] {
          color: var(--acct-accent);
          background: var(--acct-bg);
          border-color: var(--acct-border);
          border-bottom-color: var(--acct-accent);
        }
        .acct-root :focus-visible {
          outline: 3px solid var(--acct-accent);
          outline-offset: 2px;
          box-shadow: 0 0 0 2px var(--acct-bg);
        }
        .acct-panel {
          padding: 1.25rem 0.25rem;
        }
        .acct-panel[hidden] { display: none; }
        .acct-panel h3 { margin: 0 0 0.75rem; font-size: 1.25rem; line-height: 1.3; }
        .acct-dl { display: grid; grid-template-columns: minmax(8rem, max-content) 1fr; gap: 0.5rem 1.5rem; margin: 0; }
        .acct-dl dt { font-weight: 600; color: var(--acct-muted); }
        .acct-dl dd { margin: 0; overflow-wrap: anywhere; }
        .acct-fieldset { margin: 0 0 1.25rem; padding: 0.75rem 1rem 1rem; border: 1px solid var(--acct-border); border-radius: 6px; }
        .acct-fieldset legend { padding: 0 0.5rem; font-weight: 600; }
        .acct-check {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          min-height: 44px;
          cursor: pointer;
        }
        .acct-check input { width: 1.5rem; height: 1.5rem; margin: 0; flex: none; accent-color: var(--acct-accent); }
        .acct-field { display: block; margin: 0 0 1.25rem; }
        .acct-field label { display: block; margin-bottom: 0.25rem; font-weight: 600; }
        .acct-select {
          min-height: 44px;
          min-width: 12rem;
          max-width: 100%;
          padding: 0.5rem 0.75rem;
          font: inherit;
          color: var(--acct-text);
          background: var(--acct-bg);
          border: 2px solid var(--acct-border);
          border-radius: 6px;
        }
        .acct-hint { margin: 0.25rem 0 0; color: var(--acct-muted); font-size: 0.9375rem; }
        .acct-button {
          min-height: 44px;
          padding: 0.5rem 1.5rem;
          font: inherit;
          font-weight: 600;
          color: var(--acct-accent-text);
          background: var(--acct-accent);
          border: 2px solid var(--acct-accent);
          border-radius: 6px;
          cursor: pointer;
        }
        .acct-button:hover { background: #084a8c; border-color: #084a8c; }
        .acct-status { margin: 0.75rem 0 0; min-height: 1.5em; font-weight: 600; color: var(--acct-success); }
        .acct-scroll { overflow-x: auto; margin-top: 1rem; border: 1px solid var(--acct-divider); border-radius: 6px; }
        .acct-table { width: 100%; border-collapse: collapse; min-width: 32rem; }
        .acct-table caption { padding: 0.75rem; text-align: left; font-weight: 600; }
        .acct-table th, .acct-table td { padding: 0.625rem 0.75rem; text-align: left; border-top: 1px solid var(--acct-divider); }
        .acct-table thead th { background: var(--acct-surface); }
        .acct-plan { margin: 0; }
        @media (max-width: 30rem) {
          .acct-dl { grid-template-columns: 1fr; gap: 0.125rem; }
          .acct-dl dd { margin-bottom: 0.75rem; }
          .acct-tab { flex: 1 1 auto; padding-inline: 0.75rem; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .acct-tab, .acct-button { transition: background-color 0.15s ease; }
        }
        @media (forced-colors: active) {
          .acct-tab[aria-selected="true"] {
            border-color: Highlight;
            border-bottom-color: Highlight;
            color: Highlight;
            forced-color-adjust: none;
            background: Canvas;
          }
          .acct-root :focus-visible { outline-color: Highlight; box-shadow: none; }
          .acct-button { border-color: ButtonText; }
        }
      `}</style>

      <h2 id={headingId} className="acct-title">
        Account
      </h2>

      <div
        role="tablist"
        aria-label="Account sections"
        className="acct-tablist"
        onKeyDown={onTabKeyDown}
      >
        {TABS.map((tab) => {
          const selected = tab.key === activeKey;
          return (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[tab.key] = el;
              }}
              type="button"
              role="tab"
              id={tabId(tab.key)}
              className="acct-tab"
              aria-selected={selected}
              aria-controls={panelId(tab.key)}
              tabIndex={selected ? 0 : -1}
              onClick={() => activate(tab.key, false)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile panel */}
      <div
        role="tabpanel"
        id={panelId("profile")}
        className="acct-panel"
        aria-labelledby={tabId("profile")}
        hidden={activeKey !== "profile"}
        tabIndex={TABS[0].panelNeedsTabStop ? 0 : undefined}
      >
        <h3>Profile</h3>
        <p>{SAMPLE_PROFILE.bio}</p>
        <dl className="acct-dl">
          <dt>Name</dt>
          <dd>{SAMPLE_PROFILE.name}</dd>
          <dt>Email</dt>
          <dd>{SAMPLE_PROFILE.email}</dd>
          <dt>Role</dt>
          <dd>{SAMPLE_PROFILE.role}</dd>
          <dt>Location</dt>
          <dd>{SAMPLE_PROFILE.location}</dd>
          <dt>Member since</dt>
          <dd>
            <time dateTime={SAMPLE_PROFILE.memberSince}>{formatDate(SAMPLE_PROFILE.memberSince)}</time>
          </dd>
        </dl>
      </div>

      {/* Settings panel */}
      <div
        role="tabpanel"
        id={panelId("settings")}
        className="acct-panel"
        aria-labelledby={tabId("settings")}
        hidden={activeKey !== "settings"}
        tabIndex={TABS[1].panelNeedsTabStop ? 0 : undefined}
      >
        <h3>Settings</h3>
        <form onSubmit={onSave} onChange={clearSaveMessage}>
          <fieldset className="acct-fieldset">
            <legend>Notifications</legend>
            <label className="acct-check">
              <input
                type="checkbox"
                checked={emailNotes}
                onChange={(e) => setEmailNotes(e.target.checked)}
              />
              <span>Email notifications</span>
            </label>
            <label className="acct-check">
              <input
                type="checkbox"
                checked={smsNotes}
                onChange={(e) => setSmsNotes(e.target.checked)}
              />
              <span>Text message notifications</span>
            </label>
          </fieldset>

          <fieldset className="acct-fieldset">
            <legend>Security</legend>
            <label className="acct-check">
              <input
                type="checkbox"
                checked={twoFactor}
                onChange={(e) => setTwoFactor(e.target.checked)}
                aria-describedby={`${baseId}-2fa-hint`}
              />
              <span>Require two-factor authentication</span>
            </label>
            <p id={`${baseId}-2fa-hint`} className="acct-hint">
              You will be asked for a verification code when you sign in on a new device.
            </p>
          </fieldset>

          <div className="acct-field">
            <label htmlFor={`${baseId}-language`}>Language</label>
            <select
              id={`${baseId}-language`}
              className="acct-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="acct-button">
            Save settings
          </button>
          <p role="status" className="acct-status">
            {saveMessage}
          </p>
        </form>
      </div>

      {/* Billing panel */}
      <div
        role="tabpanel"
        id={panelId("billing")}
        className="acct-panel"
        aria-labelledby={tabId("billing")}
        hidden={activeKey !== "billing"}
        tabIndex={TABS[2].panelNeedsTabStop ? 0 : undefined}
      >
        <h3>Billing</h3>
        <p className="acct-plan">
          Current plan: <strong>Pro</strong>, $24.00 per month. Next payment on{" "}
          <time dateTime="2026-12-01">{formatDate("2026-12-01")}</time>.
        </p>
        {/* Scrollable region is keyboard focusable so narrow-screen users can scroll the table (WCAG 2.1.1). */}
        <div
          className="acct-scroll"
          role="region"
          aria-label="Invoice history, scrollable"
          tabIndex={0}
        >
          <table className="acct-table">
            <caption>Invoice history</caption>
            <thead>
              <tr>
                <th scope="col">Invoice</th>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col">Amount</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_INVOICES.map((inv) => (
                <tr key={inv.id}>
                  <th scope="row">{inv.id}</th>
                  <td>
                    <time dateTime={inv.date}>{formatDate(inv.date)}</time>
                  </td>
                  <td>{inv.description}</td>
                  <td>{inv.amount}</td>
                  <td>{inv.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
```
