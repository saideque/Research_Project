```tsx
import React, { useId, useRef, useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const SAMPLE_FAQS: FaqItem[] = [
  {
    question: "How do I reset my password?",
    answer:
      "Go to the sign-in page and choose \"Forgot password\". Enter the email address linked to your account and we will send you a link to create a new password. The link stays valid for 24 hours.",
  },
  {
    question: "Can I change my subscription plan later?",
    answer:
      "Yes. You can upgrade or downgrade at any time from the Billing section of your account settings. Changes take effect at the start of your next billing cycle, and any unused credit is applied automatically.",
  },
  {
    question: "Which payment methods do you accept?",
    answer:
      "We accept all major credit and debit cards, as well as bank transfers for annual plans. Invoices are available for download from the Billing section whenever you need them.",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "Our support team is available Monday to Friday, 9:00 to 17:00 (UTC), by email or live chat. We aim to reply to every request within one business day.",
  },
];

const styles = `
  .faq-root {
    --faq-text: #1a1a1a;
    --faq-bg: #ffffff;
    --faq-border: #767676;
    --faq-hover: #f0f4ff;
    --faq-focus: #0b57d0;
    max-width: 42rem;
    margin: 0 auto;
    padding: 1rem;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
    color: var(--faq-text);
    background: var(--faq-bg);
    line-height: 1.5;
  }
  .faq-root h2 {
    font-size: 1.5rem;
    margin: 0 0 1rem;
  }
  .faq-item {
    border: 1px solid var(--faq-border);
    border-radius: 0.5rem;
    margin-bottom: 0.5rem;
    background: var(--faq-bg);
    overflow: hidden;
  }
  .faq-heading {
    margin: 0;
    font-size: 1rem;
  }
  .faq-button {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
    min-height: 44px;
    padding: 0.75rem 1rem;
    font: inherit;
    font-weight: 600;
    color: var(--faq-text);
    cursor: pointer;
  }
  .faq-button:hover {
    background: var(--faq-hover);
  }
  .faq-button:focus-visible {
    outline: 3px solid var(--faq-focus);
    outline-offset: -3px;
    background: var(--faq-hover);
  }
  .faq-icon {
    flex: none;
    width: 1.25rem;
    height: 1.25rem;
    transition: transform 0.2s ease;
  }
  .faq-button[aria-expanded="true"] .faq-icon {
    transform: rotate(180deg);
  }
  .faq-panel {
    padding: 0.75rem 1rem 1rem;
    border-top: 1px solid var(--faq-border);
  }
  .faq-panel p {
    margin: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .faq-icon {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .faq-button:focus-visible {
      outline: 3px solid Highlight;
    }
    .faq-icon {
      forced-color-adjust: auto;
    }
  }
`;

export default function FaqAccordion(): JSX.Element {
  const baseId = useId();
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (index: number) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  // Optional keyboard support from the WAI-ARIA Authoring Practices:
  // Up/Down arrows move between headers, Home/End jump to first/last.
  // Enter and Space are handled natively by <button>.
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const last = SAMPLE_FAQS.length - 1;
    let target: number | null = null;

    switch (event.key) {
      case "ArrowDown":
        target = index === last ? 0 : index + 1;
        break;
      case "ArrowUp":
        target = index === 0 ? last : index - 1;
        break;
      case "Home":
        target = 0;
        break;
      case "End":
        target = last;
        break;
      default:
        return;
    }

    event.preventDefault();
    buttonRefs.current[target]?.focus();
  };

  return (
    <section className="faq-root" aria-labelledby={`${baseId}-title`}>
      <style>{styles}</style>
      <h2 id={`${baseId}-title`}>Frequently asked questions</h2>

      {SAMPLE_FAQS.map((item, index) => {
        const isOpen = openItems.has(index);
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;

        return (
          <div className="faq-item" key={buttonId}>
            <h3 className="faq-heading">
              <button
                type="button"
                id={buttonId}
                className="faq-button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                ref={(el) => {
                  buttonRefs.current[index] = el;
                }}
              >
                <span>{item.question}</span>
                <svg
                  className="faq-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <polyline points="4,7 10,13 16,7" />
                </svg>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="faq-panel"
              hidden={!isOpen}
            >
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
```
