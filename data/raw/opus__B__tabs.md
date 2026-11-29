```tsx
import React, { useId, useRef, useState } from 'react';

/* ------------------------------------------------------------------ */
/* Types and sample data                                               */
/* ------------------------------------------------------------------ */

type TabId = 'profile' | 'settings' | 'billing';

interface TabDefinition {
  id: TabId;
  label: string;
}

type ThemePreference = 'system' | 'light' | 'dark';

const TABS: readonly TabDefinition[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'settings', label: 'Settings' },
  { id: 'billing', label: 'Billing' },
];

const SAMPLE_USER = {
  name: 'Jordan Rivera',
  initials: 'JR',
  role: 'Product Designer',
  email: 'jordan.rivera@example.com',
  location: 'Lisbon, Portugal',
  timeZone: 'Western European Time (UTC+0)',
  memberSince: '2021-03-14',
};

const SAMPLE_BILLING = {
  plan: 'Pro',
  pricePerMonth: 12,
  nextBillingDate: '2026-12-15',
  card: { brand: 'Visa', last4: '4242', expires: 'August 2028' },
  invoices: [
    { id: 'INV-1042', date: '2026-11-15', description: 'Pro plan, monthly', amount: 12, status: 'Paid' },
    { id: 'INV-1031', date: '2026-10-15', description: 'Pro plan, monthly', amount: 12, status: 'Paid' },
    { id: 'INV-1019', date: '2026-09-15', description: 'Pro plan, monthly', amount: 12, status: 'Paid' },
  ],
};

const THEME_OPTIONS: ReadonlyArray<{ value: ThemePreference; label: string }> = [
  { value: 'system', label: 'Match my system setting' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const formatDate = (isoDate: string): string => dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
const formatCurrency = (amount: number): string => currencyFormatter.format(amount);

/* ------------------------------------------------------------------ */
/* Styles (scoped by the "acct-" class prefix)                         */
/* ------------------------------------------------------------------ */

const STYLES = `
.acct-tabs {
  --acct-text: #1f2937;       /* 14.7:1 on white */
  --acct-muted: #4b5563;      /* 7.6:1 on white */
  --acct-bg: #ffffff;
  --acct-border: #6b7280;     /* 4.8:1 on white */
  --acct-subtle-border: #d1d5db;
  --acct-accent: #1d4ed8;     /* 6.7:1 on white */
  --acct-accent-dark: #1e3a8a;
  --acct-hover: #eff6ff;
  --acct-success: #166534;    /* 7.1:1 on white */
  box-sizing: border-box;
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.5rem;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: var(--acct-text);
  background: var(--acct-bg);
}
.acct-tabs *, .acct-tabs *::before, .acct-tabs *::after { box-sizing: inherit; }

.acct-title { margin: 0 0 1rem; font-size: 1.5rem; line-height: 1.3; }

/* Tab list */
.acct-tablist {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  border-bottom: 1px solid var(--acct-border);
}
.acct-tab {
  position: relative;
  appearance: none;
  margin: 0 0 -1px;
  padding: 0.75rem 1.25rem;
  min-height: 2.75rem;
  min-width: 2.75rem;
  font: inherit;
  font-weight: 600;
  color: var(--acct-muted);
  background: transparent;
  border: 0;
  border-bottom: 3px solid transparent;
  border-radius: 0.375rem 0.375rem 0 0;
  cursor: pointer;
}
.acct-tab:hover { color: var(--acct-text); background: var(--acct-hover); }
.acct-tab[aria-selected="true"] {
  color: var(--acct-accent);
  border-bottom-color: var(--acct-accent);
}
.acct-tab:focus-visible {
  z-index: 1;
  outline: 3px solid var(--acct-accent);
  outline-offset: 2px;
}

/* Tab panels */
.acct-panel { padding: 1.5rem 0.25rem 0.5rem; }
.acct-panel[hidden] { display: none; }
.acct-panel:focus-visible {
  outline: 3px solid var(--acct-accent);
  outline-offset: 2px;
  border-radius: 0.25rem;
}
.acct-panel-title { margin: 0 0 1rem; font-size: 1.25rem; line-height: 1.3; }

/* Profile */
.acct-profile { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
.acct-avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  font-size: 1.25rem;
  font-weight: 700;
  color: #ffffff;
  background: var(--acct-accent);
}
.acct-name { margin: 0; font-size: 1.25rem; font-weight: 700; }
.acct-muted { margin: 0; color: var(--acct-muted); }

.acct-dl { display: grid; gap: 0.75rem; margin: 0; }
.acct-dl > div { display: grid; grid-template-columns: minmax(8rem, 12rem) 1fr; gap: 0.25rem 1rem; }
.acct-dl dt { font-weight: 600; }
.acct-dl dd { margin: 0; overflow-wrap: anywhere; }

/* Settings */
.acct-fieldset {
  margin: 0 0 1.25rem;
  padding: 0.75rem 1rem 0.5rem;
  border: 1px solid var(--acct-subtle-border);
  border-radius: 0.5rem;
}
.acct-fieldset legend { padding: 0 0.25rem; font-weight: 600; }
.acct-check {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  cursor: pointer;
}
.acct-check input {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  accent-color: var(--acct-accent);
  cursor: pointer;
}
.acct-field { margin: 0 0 1.25rem; }
.acct-field > label { display: block; margin-bottom: 0.25rem; font-weight: 600; }
.acct-select {
  min-width: 12rem;
  max-width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: var(--acct-text);
  background: #ffffff;
  border: 1px solid var(--acct-border);
  border-radius: 0.375rem;
}
.acct-hint { margin: 0.25rem 0 0; font-size: 0.875rem; color: var(--acct-muted); }
.acct-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
.acct-button {
  min-height: 2.75rem;
  padding: 0.625rem 1.25rem;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: var(--acct-accent);
  border: 2px solid var(--acct-accent);
  border-radius: 0.375rem;
  cursor: pointer;
}
.acct-button:hover { background: var(--acct-accent-dark); border-color: var(--acct-accent-dark); }
.acct-status { margin: 0; font-weight: 600; color: var(--acct-success); }

.acct-check input:focus-visible,
.acct-select:focus-visible,
.acct-button:focus-visible,
.acct-table-wrap:focus-visible {
  outline: 3px solid var(--acct-accent);
  outline-offset: 2px;
}

/* Billing */
.acct-card {
  margin: 0 0 1.5rem;
  padding: 1rem;
  border: 1px solid var(--acct-subtle-border);
  border-radius: 0.5rem;
}
.acct-table-wrap { overflow-x: auto; border-radius: 0.25rem; }
.acct-table { width: 100%; min-width: 32rem; border-collapse: collapse; }
.acct-table caption {
  padding-bottom: 0.5rem;
  text-align: start;
  font-size: 1.125rem;
  font-weight: 700;
}
.acct-table th,
.acct-table td {
  padding: 0.625rem 0.75rem;
  text-align: start;
  vertical-align: top;
  border-bottom: 1px solid var(--acct-subtle-border);
}
.acct-table thead th { border-bottom: 2px solid var(--acct-border); }
.acct-table tbody th { font-weight: 600; }
.acct-table .acct-num { text-align: end; font-variant-numeric: tabular-nums; }
.acct-badge {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #14532d;
  background: #dcfce7;
  border: 1px solid #15803d;
  border-radius: 999px;
}

/* Small screens: stack label/value pairs */
@media (max-width: 30rem) {
  .acct-tabs { padding: 1rem; }
  .acct-dl > div { grid-template-columns: 1fr; gap: 0; }
}

/* Only animate for users who have not asked for reduced motion */
@media (prefers-reduced-motion: no-preference) {
  .acct-tab, .acct-button { transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease; }
}

/* Windows High Contrast / forced colors */
@media (forced-colors: active) {
  .acct-tab[aria-selected="true"] { border-bottom-color: Highlight; }
  .acct-tab:focus-visible,
  .acct-panel:focus-visible,
  .acct-check input:focus-visible,
  .acct-select:focus-visible,
  .acct-button:focus-visible,
  .acct-table-wrap:focus-visible { outline-color: Highlight; }
  .acct-avatar, .acct-badge { border: 1px solid CanvasText; }
}
`;

/* ------------------------------------------------------------------ */
/* Panels                                                              */
/* ------------------------------------------------------------------ */

function ProfilePanel() {
  return (
    <>
      <h3 className="acct-panel-title">Profile information</h3>
      <div className="acct-profile">
        <div className="acct-avatar" aria-hidden="true">
          {SAMPLE_USER.initials}
        </div>
        <div>
          <p className="acct-name">{SAMPLE_USER.name}</p>
          <p className="acct-muted">{SAMPLE_USER.role}</p>
        </div>
      </div>
      <dl className="acct-dl">
        <div>
          <dt>Email</dt>
          <dd>{SAMPLE_USER.email}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{SAMPLE_USER.location}</dd>
        </div>
        <div>
          <dt>Time zone</dt>
          <dd>{SAMPLE_USER.timeZone}</dd>
        </div>
        <div>
          <dt>Member since</dt>
          <dd>
            <time dateTime={SAMPLE_USER.memberSince}>{formatDate(SAMPLE_USER.memberSince)}</time>
          </dd>
        </div>
      </dl>
    </>
  );
}

function SettingsPanel() {
  const idPrefix = useId();
  const languageId = `${idPrefix}-language`;
  const languageHintId = `${idPrefix}-language-hint`;
  const themeName = `${idPrefix}-theme`;

  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [newsletter, setNewsletter] = useState(false);
  const [language, setLanguage] = useState('en');
  const [theme, setTheme] = useState<ThemePreference>('system');
  const [status, setStatus] = useState('');

  const clearStatus = () => setStatus('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Including the time makes the message change on every save,
    // so screen readers announce repeated saves too.
    setStatus(`Settings saved at ${new Date().toLocaleTimeString('en-US')}.`);
  };

  return (
    <>
      <h3 className="acct-panel-title">Preferences</h3>
      <form onSubmit={handleSubmit}>
        <fieldset className="acct-fieldset">
          <legend>Notifications</legend>
          <label className="acct-check">
            <input
              type="checkbox"
              checked={securityAlerts}
              onChange={(event) => {
                setSecurityAlerts(event.target.checked);
                clearStatus();
              }}
            />
            <span>Email me about security and account activity</span>
          </label>
          <label className="acct-check">
            <input
              type="checkbox"
              checked={newsletter}
              onChange={(event) => {
                setNewsletter(event.target.checked);
                clearStatus();
              }}
            />
            <span>Send me product updates and newsletters</span>
          </label>
        </fieldset>

        <div className="acct-field">
          <label htmlFor={languageId}>Language</label>
          <select
            id={languageId}
            className="acct-select"
            value={language}
            aria-describedby={languageHintId}
            onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
              setLanguage(event.target.value);
              clearStatus();
            }}
          >
            <option value="en">English</option>
            <option value="es" lang="es">
              Español
            </option>
            <option value="fr" lang="fr">
              Français
            </option>
            <option value="pt" lang="pt">
              Português
            </option>
          </select>
          <p id={languageHintId} className="acct-hint">
            Used for emails and the app interface.
          </p>
        </div>

        <fieldset className="acct-fieldset">
          <legend>Theme</legend>
          {THEME_OPTIONS.map((option) => (
            <label key={option.value} className="acct-check">
              <input
                type="radio"
                name={themeName}
                value={option.value}
                checked={theme === option.value}
                onChange={() => {
                  setTheme(option.value);
                  clearStatus();
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>

        <div className="acct-actions">
          <button type="submit" className="acct-button">
            Save settings
          </button>
          {/* Live region is always rendered so updates are announced reliably. */}
          <p role="status" className="acct-status">
            {status}
          </p>
        </div>
      </form>
    </>
  );
}

function BillingPanel() {
  const captionId = `${useId()}-invoices-caption`;
  const { plan, pricePerMonth, nextBillingDate, card, invoices } = SAMPLE_BILLING;

  return (
    <>
      <h3 className="acct-panel-title">Billing overview</h3>
      <div className="acct-card">
        <dl className="acct-dl">
          <div>
            <dt>Current plan</dt>
            <dd>
              {plan}, {formatCurrency(pricePerMonth)} per month
            </dd>
          </div>
          <div>
            <dt>Next payment</dt>
            <dd>
              <time dateTime={nextBillingDate}>{formatDate(nextBillingDate)}</time>
            </dd>
          </div>
          <div>
            <dt>Payment method</dt>
            <dd>
              {card.brand} ending in {card.last4}, expires {card.expires}
            </dd>
          </div>
        </dl>
      </div>

      {/* Focusable, labelled scroll container so keyboard users can scroll the table on narrow screens. */}
      <div className="acct-table-wrap" role="region" aria-labelledby={captionId} tabIndex={0}>
        <table className="acct-table">
          <caption id={captionId}>Recent invoices</caption>
          <thead>
            <tr>
              <th scope="col">Invoice</th>
              <th scope="col">Date</th>
              <th scope="col">Description</th>
              <th scope="col" className="acct-num">
                Amount
              </th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <th scope="row">{invoice.id}</th>
                <td>
                  <time dateTime={invoice.date}>{formatDate(invoice.date)}</time>
                </td>
                <td>{invoice.description}</td>
                <td className="acct-num">{formatCurrency(invoice.amount)}</td>
                <td>
                  <span className="acct-badge">{invoice.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const PANEL_CONTENT: Record<TabId, () => React.ReactElement> = {
  profile: ProfilePanel,
  settings: SettingsPanel,
  billing: BillingPanel,
};

/* ------------------------------------------------------------------ */
/* Tabs component                                                      */
/* ------------------------------------------------------------------ */

export default function AccountTabs() {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const getTabId = (id: TabId) => `${baseId}-tab-${id}`;
  const getPanelId = (id: TabId) => `${baseId}-panel-${id}`;

  const [selectedId, setSelectedId] = useState<TabId>('profile');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectAndFocus = (index: number) => {
    setSelectedId(TABS[index].id);
    tabRefs.current[index]?.focus();
  };

  // Keyboard support per the WAI-ARIA APG Tabs pattern (automatic activation):
  // Left/Right arrows move between tabs (wrapping), Home/End jump to first/last.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const lastIndex = TABS.length - 1;
    const isRtl = window.getComputedStyle(event.currentTarget).direction === 'rtl';
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const previousKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;
    if (event.key === nextKey) {
      targetIndex = index === lastIndex ? 0 : index + 1;
    } else if (event.key === previousKey) {
      targetIndex = index === 0 ? lastIndex : index - 1;
    } else if (event.key === 'Home') {
      targetIndex = 0;
    } else if (event.key === 'End') {
      targetIndex = lastIndex;
    }

    if (targetIndex === null) return;
    event.preventDefault();
    selectAndFocus(targetIndex);
  };

  return (
    <section className="acct-tabs" aria-labelledby={titleId}>
      <style>{STYLES}</style>

      <h2 id={titleId} className="acct-title">
        Account
      </h2>

      <div role="tablist" aria-labelledby={titleId} className="acct-tablist">
        {TABS.map((tab, index) => {
          const isSelected = tab.id === selectedId;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={getTabId(tab.id)}
              className="acct-tab"
              aria-selected={isSelected}
              aria-controls={getPanelId(tab.id)}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedId(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* All panels stay mounted (so aria-controls targets exist and form state persists);
          inactive ones are removed from view and the accessibility tree with `hidden`. */}
      {TABS.map((tab) => {
        const PanelContent = PANEL_CONTENT[tab.id];
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={getPanelId(tab.id)}
            aria-labelledby={getTabId(tab.id)}
            tabIndex={0}
            hidden={tab.id !== selectedId}
            className="acct-panel"
          >
            <PanelContent />
          </div>
        );
      })}
    </section>
  );
}
```
