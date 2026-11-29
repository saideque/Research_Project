```tsx
import React, { useId, useRef, useState, KeyboardEvent } from "react";

type TabId = "profile" | "settings" | "billing";

interface TabDefinition {
  id: TabId;
  label: string;
}

const TABS: TabDefinition[] = [
  { id: "profile", label: "Profile" },
  { id: "settings", label: "Settings" },
  { id: "billing", label: "Billing" },
];

const SAMPLE_DATA = {
  profile: {
    name: "Jordan Lee",
    email: "jordan.lee@example.com",
    role: "Product Designer",
    bio: "Designs accessible interfaces for web and mobile products.",
  },
  settings: {
    emailNotifications: true,
    marketingEmails: false,
    twoFactorAuth: true,
    language: "English (US)",
    timeZone: "America/New_York",
  },
  billing: {
    plan: "Pro (annual)",
    nextInvoiceDate: "December 15, 2026",
    nextInvoiceAmount: "$96.00",
    paymentMethod: "Visa ending in 4242",
  },
};

const STYLES = `
.tabs-root {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1a1a1a;
  background: #ffffff;
  max-width: 640px;
  margin: 0 auto;
  padding: 16px;
  box-sizing: border-box;
  line-height: 1.5;
}
.tabs-title {
  font-size: 1.5rem;
  margin: 0 0 12px;
}
.tablist {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  border-bottom: 2px solid #767676;
}
.tab {
  appearance: none;
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  margin-bottom: -2px;
  padding: 10px 16px;
  min-height: 44px;
  min-width: 44px;
  font: inherit;
  font-weight: 600;
  color: #1a1a1a;
  cursor: pointer;
}
.tab:hover {
  background: #f0f4f8;
}
.tab[aria-selected="true"] {
  color: #0b4f8a;
  border-bottom-color: #0b4f8a;
}
.tab:focus-visible,
.panel:focus-visible {
  outline: 3px solid #0b4f8a;
  outline-offset: 2px;
}
.panel {
  padding: 16px 4px;
}
.panel[hidden] {
  display: none;
}
.panel-heading {
  font-size: 1.125rem;
  margin: 0 0 12px;
}
.panel-list {
  display: grid;
  grid-template-columns: minmax(120px, max-content) 1fr;
  gap: 8px 16px;
  margin: 0;
}
.panel-list dt {
  font-weight: 600;
  color: #333333;
}
.panel-list dd {
  margin: 0;
}
@media (prefers-reduced-motion: reduce) {
  .tab {
    transition: none;
  }
}
`;

export default function TabbedInterface() {
  const baseId = useId();
  const [selectedTab, setSelectedTab] = useState<TabId>("profile");
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    profile: null,
    settings: null,
    billing: null,
  });

  const activateAndFocus = (id: TabId) => {
    setSelectedTab(id);
    tabRefs.current[id]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % TABS.length;
        break;
      case "ArrowLeft":
        nextIndex = (index - 1 + TABS.length) % TABS.length;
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
    activateAndFocus(TABS[nextIndex].id);
  };

  const tabId = (id: TabId) => `${baseId}-tab-${id}`;
  const panelId = (id: TabId) => `${baseId}-panel-${id}`;

  const renderPanelContent = (id: TabId) => {
    switch (id) {
      case "profile": {
        const data = SAMPLE_DATA.profile;
        return (
          <>
            <h3 className="panel-heading">Profile details</h3>
            <dl className="panel-list">
              <dt>Name</dt>
              <dd>{data.name}</dd>
              <dt>Email</dt>
              <dd>{data.email}</dd>
              <dt>Role</dt>
              <dd>{data.role}</dd>
              <dt>Bio</dt>
              <dd>{data.bio}</dd>
            </dl>
          </>
        );
      }
      case "settings": {
        const data = SAMPLE_DATA.settings;
        return (
          <>
            <h3 className="panel-heading">Account settings</h3>
            <dl className="panel-list">
              <dt>Email notifications</dt>
              <dd>{data.emailNotifications ? "On" : "Off"}</dd>
              <dt>Marketing emails</dt>
              <dd>{data.marketingEmails ? "On" : "Off"}</dd>
              <dt>Two-factor authentication</dt>
              <dd>{data.twoFactorAuth ? "Enabled" : "Disabled"}</dd>
              <dt>Language</dt>
              <dd>{data.language}</dd>
              <dt>Time zone</dt>
              <dd>{data.timeZone}</dd>
            </dl>
          </>
        );
      }
      case "billing": {
        const data = SAMPLE_DATA.billing;
        return (
          <>
            <h3 className="panel-heading">Billing information</h3>
            <dl className="panel-list">
              <dt>Plan</dt>
              <dd>{data.plan}</dd>
              <dt>Next invoice date</dt>
              <dd>{data.nextInvoiceDate}</dd>
              <dt>Next invoice amount</dt>
              <dd>{data.nextInvoiceAmount}</dd>
              <dt>Payment method</dt>
              <dd>{data.paymentMethod}</dd>
            </dl>
          </>
        );
      }
    }
  };

  return (
    <div className="tabs-root">
      <style>{STYLES}</style>
      <h2 className="tabs-title">Account</h2>
      <div role="tablist" aria-label="Account sections" className="tablist">
        {TABS.map((tab, index) => {
          const isSelected = selectedTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[tab.id] = element;
              }}
              type="button"
              role="tab"
              id={tabId(tab.id)}
              aria-selected={isSelected}
              aria-controls={panelId(tab.id)}
              tabIndex={isSelected ? 0 : -1}
              className="tab"
              onClick={() => setSelectedTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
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
          id={panelId(tab.id)}
          aria-labelledby={tabId(tab.id)}
          hidden={selectedTab !== tab.id}
          tabIndex={0}
          className="panel"
        >
          {renderPanelContent(tab.id)}
        </div>
      ))}
    </div>
  );
}
```
