```tsx
import React, { useId, useRef, useState } from "react";

type TabId = "profile" | "settings" | "billing";

interface TabItem {
  id: TabId;
  label: string;
}

const TABS: TabItem[] = [
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
  { id: "billing", label: "Billing" },
];

const SAMPLE_PROFILE = {
  name: "Jordan Rivera",
  initials: "JR",
  role: "Product Designer",
  email: "jordan.rivera@example.com",
  location: "Lisbon, Portugal",
  memberSince: "March 2021",
  bio: "Designer focused on accessible, human-centred interfaces. Enjoys coffee, cycling and well-documented design systems.",
};

type SettingKey = "emailNotifications" | "productUpdates" | "twoFactor";

interface SettingOption {
  key: SettingKey;
  label: string;
  description: string;
}

const SETTING_OPTIONS: SettingOption[] = [
  {
    key: "emailNotifications",
    label: "Email notifications",
    description: "Receive an email when someone comments on your work.",
  },
  {
    key: "productUpdates",
    label: "Product updates",
    description: "Get a monthly summary of new features and improvements.",
  },
  {
    key: "twoFactor",
    label: "Two-factor authentication",
    description: "Require a verification code when signing in on a new device.",
  },
];

type SettingsState = Record<SettingKey, boolean>;

const INITIAL_SETTINGS: SettingsState = {
  emailNotifications: true,
  productUpdates: false,
  twoFactor: true,
};

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "pt", name: "Português" },
  { code: "es", name: "Español" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" },
];

const SAMPLE_BILLING = {
  plan: "Pro",
  price: "$24 per month",
  nextBillingDate: "December 15, 2026",
  paymentMethod: "Visa ending in 4242",
  invoices: [
    { id: "INV-1042", date: "November 15, 2026", amount: "$24.00", status: "Paid" },
    { id: "INV-1031", date: "October 15, 2026", amount: "$24.00", status: "Paid" },
    { id: "INV-1019", date: "September 15, 2026", amount: "$24.00", status: "Paid" },
  ],
};

const STYLES = `
.acct-tabs {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #1f2937;
  background: #ffffff;
  line-height: 1.5;
  max-width: 720px;
  margin: 2rem auto;
  padding: 0 1rem;
}
.acct-tabs *,
.acct-tabs *::before,
.acct-tabs *::after {
  box-sizing: border-box;
}
.acct-tabs__title {
  font-size: 1.5rem;
  margin: 0 0 1rem;
}
.acct-tabs__list {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid #d1d5db;
}
.acct-tabs__tab {
  appearance: none;
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  border-radius: 6px 6px 0 0;
  margin-bottom: -1px;
  padding: 0.75rem 1rem;
  font: inherit;
  font-weight: 600;
  color: #4b5563;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease;
}
.acct-tabs__tab:hover {
  color: #111827;
  background: #f3f4f6;
}
.acct-tabs__tab[aria-selected="true"] {
  color: #1d4ed8;
  border-bottom-color: #1d4ed8;
}
.acct-tabs__tab:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.acct-tabs__panel {
  padding: 1.5rem 0.25rem;
}
.acct-tabs__panel:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 4px;
  border-radius: 4px;
}
.acct-panel__title {
  font-size: 1.25rem;
  margin: 0 0 1rem;
}
.acct-tabs p {
  margin: 0;
}
.acct-tabs a {
  color: #1d4ed8;
  text-decoration: underline;
}
.acct-tabs a:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
  border-radius: 2px;
}

/* Profile */
.acct-profile {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}
.acct-avatar {
  flex: none;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #1d4ed8;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 700;
}
.acct-profile__name {
  font-size: 1.125rem;
  font-weight: 700;
}
.acct-profile__role {
  color: #4b5563;
}
.acct-profile__bio {
  margin-bottom: 1.25rem !important;
}
.acct-details {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.5rem 1.5rem;
  margin: 0;
}
.acct-details dt {
  font-weight: 600;
  color: #374151;
}
.acct-details dd {
  margin: 0;
  overflow-wrap: anywhere;
}

/* Settings */
.acct-fieldset {
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  margin: 0 0 1.25rem;
}
.acct-legend {
  font-weight: 700;
  padding: 0 0.25rem;
}
.acct-option {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
}
.acct-option:last-child {
  border-bottom: none;
}
.acct-option__input {
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0.15rem 0 0;
  accent-color: #1d4ed8;
  cursor: pointer;
}
.acct-option__input:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.acct-option__label {
  font-weight: 600;
  cursor: pointer;
}
.acct-option__desc {
  color: #4b5563;
  font-size: 0.9375rem;
}
.acct-field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin-bottom: 1.25rem;
  max-width: 260px;
}
.acct-field__label {
  font-weight: 600;
}
.acct-select {
  font: inherit;
  color: #1f2937;
  background: #ffffff;
  border: 1px solid #6b7280;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
}
.acct-select:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.acct-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}
.acct-button {
  appearance: none;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: #1d4ed8;
  border: 2px solid #1d4ed8;
  border-radius: 6px;
  padding: 0.5rem 1.25rem;
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.acct-button:hover {
  background: #1e40af;
  border-color: #1e40af;
}
.acct-button:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.acct-status {
  color: #166534;
  font-weight: 600;
}

/* Billing */
.acct-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin: 0 0 1.5rem;
}
.acct-card {
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 1rem;
}
.acct-card dt {
  color: #4b5563;
  font-size: 0.875rem;
  font-weight: 600;
}
.acct-card dd {
  margin: 0;
}
.acct-card__value {
  font-size: 1.125rem;
  font-weight: 700;
}
.acct-card__meta {
  color: #4b5563;
  font-size: 0.9375rem;
}
.acct-table {
  width: 100%;
  border-collapse: collapse;
}
.acct-table__caption {
  text-align: left;
  font-weight: 700;
  font-size: 1.0625rem;
  padding-bottom: 0.5rem;
}
.acct-table th,
.acct-table td {
  text-align: left;
  padding: 0.625rem 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}
.acct-table thead th {
  color: #374151;
  font-size: 0.875rem;
  border-bottom: 2px solid #d1d5db;
}
.acct-table tbody th {
  font-weight: 600;
}
.acct-badge {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
  font-size: 0.875rem;
  font-weight: 600;
}

@media (max-width: 480px) {
  .acct-details {
    grid-template-columns: 1fr;
    gap: 0.125rem;
  }
  .acct-details dd {
    margin-bottom: 0.5rem;
  }
  .acct-tabs__tab {
    padding: 0.75rem 0.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .acct-tabs * {
    transition: none !important;
  }
}

@media (forced-colors: active) {
  .acct-tabs__tab[aria-selected="true"] {
    border-bottom-color: Highlight;
  }
}
`;

export default function AccountTabs() {
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [settings, setSettings] = useState<SettingsState>(INITIAL_SETTINGS);
  const [language, setLanguage] = useState<string>("en");
  const [saveMessage, setSaveMessage] = useState<string>("");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const languageId = `${baseId}-language`;
  const getTabId = (id: TabId) => `${baseId}-tab-${id}`;
  const getPanelId = (id: TabId) => `${baseId}-panel-${id}`;

  const selectTabAt = (index: number) => {
    setActiveTab(TABS[index].id);
    tabRefs.current[index]?.focus();
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const lastIndex = TABS.length - 1;
    let nextIndex: number;

    switch (event.key) {
      case "ArrowRight":
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case "ArrowLeft":
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectTabAt(nextIndex);
  };

  const toggleSetting = (key: SettingKey) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    setSaveMessage("");
  };

  const handleSettingsSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveMessage("Your settings have been saved.");
  };

  return (
    <section className="acct-tabs" aria-labelledby={headingId}>
      <style>{STYLES}</style>

      <h2 id={headingId} className="acct-tabs__title">
        Account
      </h2>

      <div role="tablist" aria-label="Account sections" className="acct-tabs__list">
        {TABS.map((tab, index) => {
          const isSelected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={getTabId(tab.id)}
              aria-selected={isSelected}
              aria-controls={getPanelId(tab.id)}
              tabIndex={isSelected ? 0 : -1}
              className="acct-tabs__tab"
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile panel */}
      <div
        role="tabpanel"
        id={getPanelId("profile")}
        aria-labelledby={getTabId("profile")}
        hidden={activeTab !== "profile"}
        tabIndex={0}
        className="acct-tabs__panel"
      >
        <h3 className="acct-panel__title">Profile</h3>

        <div className="acct-profile">
          <div className="acct-avatar" aria-hidden="true">
            {SAMPLE_PROFILE.initials}
          </div>
          <div>
            <p className="acct-profile__name">{SAMPLE_PROFILE.name}</p>
            <p className="acct-profile__role">{SAMPLE_PROFILE.role}</p>
          </div>
        </div>

        <p className="acct-profile__bio">{SAMPLE_PROFILE.bio}</p>

        <dl className="acct-details">
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${SAMPLE_PROFILE.email}`}>{SAMPLE_PROFILE.email}</a>
          </dd>
          <dt>Location</dt>
          <dd>{SAMPLE_PROFILE.location}</dd>
          <dt>Member since</dt>
          <dd>{SAMPLE_PROFILE.memberSince}</dd>
        </dl>
      </div>

      {/* Settings panel */}
      <div
        role="tabpanel"
        id={getPanelId("settings")}
        aria-labelledby={getTabId("settings")}
        hidden={activeTab !== "settings"}
        tabIndex={0}
        className="acct-tabs__panel"
      >
        <h3 className="acct-panel__title">Settings</h3>

        <form onSubmit={handleSettingsSubmit} noValidate>
          <fieldset className="acct-fieldset">
            <legend className="acct-legend">Notifications and security</legend>
            {SETTING_OPTIONS.map((option) => {
              const inputId = `${baseId}-setting-${option.key}`;
              const descriptionId = `${inputId}-description`;
              return (
                <div key={option.key} className="acct-option">
                  <input
                    id={inputId}
                    type="checkbox"
                    className="acct-option__input"
                    checked={settings[option.key]}
                    onChange={() => toggleSetting(option.key)}
                    aria-describedby={descriptionId}
                  />
                  <div>
                    <label htmlFor={inputId} className="acct-option__label">
                      {option.label}
                    </label>
                    <p id={descriptionId} className="acct-option__desc">
                      {option.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </fieldset>

          <div className="acct-field">
            <label htmlFor={languageId} className="acct-field__label">
              Display language
            </label>
            <select
              id={languageId}
              className="acct-select"
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);
                setSaveMessage("");
              }}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} lang={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <div className="acct-actions">
            <button type="submit" className="acct-button">
              Save changes
            </button>
            <p role="status" className="acct-status">
              {saveMessage}
            </p>
          </div>
        </form>
      </div>

      {/* Billing panel */}
      <div
        role="tabpanel"
        id={getPanelId("billing")}
        aria-labelledby={getTabId("billing")}
        hidden={activeTab !== "billing"}
        tabIndex={0}
        className="acct-tabs__panel"
      >
        <h3 className="acct-panel__title">Billing</h3>

        <dl className="acct-cards">
          <div className="acct-card">
            <dt>Current plan</dt>
            <dd className="acct-card__value">{SAMPLE_BILLING.plan}</dd>
            <dd className="acct-card__meta">{SAMPLE_BILLING.price}</dd>
          </div>
          <div className="acct-card">
            <dt>Next payment</dt>
            <dd className="acct-card__value">{SAMPLE_BILLING.nextBillingDate}</dd>
          </div>
          <div className="acct-card">
            <dt>Payment method</dt>
            <dd className="acct-card__value">{SAMPLE_BILLING.paymentMethod}</dd>
          </div>
        </dl>

        <table className="acct-table">
          <caption className="acct-table__caption">Recent invoices</caption>
          <thead>
            <tr>
              <th scope="col">Invoice</th>
              <th scope="col">Date</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE_BILLING.invoices.map((invoice) => (
              <tr key={invoice.id}>
                <th scope="row">{invoice.id}</th>
                <td>{invoice.date}</td>
                <td>{invoice.amount}</td>
                <td>
                  <span className="acct-badge">{invoice.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
```
