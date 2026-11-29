```tsx
import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

interface FaqItem {
  id: string;
  question: string;
  answer: string[];
}

const SAMPLE_FAQS: FaqItem[] = [
  {
    id: "shipping",
    question: "How long does shipping take?",
    answer: [
      "Standard shipping takes 3 to 5 business days. Express shipping arrives in 1 to 2 business days.",
      "You will receive an email with a tracking number as soon as your order leaves our warehouse.",
    ],
  },
  {
    id: "returns",
    question: "What is your return policy?",
    answer: [
      "You can return any unused item within 30 days of delivery for a full refund. Return shipping is free for exchanges.",
    ],
  },
  {
    id: "account",
    question: "Do I need an account to place an order?",
    answer: [
      "No. You can check out as a guest. Creating an account lets you track orders, save addresses, and reorder faster.",
    ],
  },
  {
    id: "support",
    question: "How can I contact customer support?",
    answer: [
      "Our support team is available Monday to Friday, 9 a.m. to 6 p.m., by email, chat, or phone.",
      "We aim to respond to every message within one business day.",
    ],
  },
];

/*
 * Styles are scoped under the .faq class.
 * - All text meets 4.5:1 contrast; borders, icons and focus rings meet 3:1 (WCAG 1.4.3 / 1.4.11).
 * - Clear, high-contrast focus indicator (WCAG 2.4.7) that is never hidden (WCAG 2.4.11).
 * - Triggers are at least 44px tall, exceeding the 24x24px minimum target size (WCAG 2.5.8).
 * - Relative units and no fixed heights, so content reflows and supports text spacing (WCAG 1.4.4 / 1.4.10 / 1.4.12).
 * - Motion is removed for users who prefer reduced motion; Windows High Contrast is supported.
 */
const styles = `
.faq {
  --faq-fg: #1b1b1b;
  --faq-bg: #ffffff;
  --faq-border: #6e6e6e;
  --faq-hover: #eef3fb;
  --faq-focus: #0b57d0;
  box-sizing: border-box;
  max-width: 48rem;
  margin: 0 auto;
  padding: 1rem;
  color: var(--faq-fg);
  background: var(--faq-bg);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}

.faq *,
.faq *::before,
.faq *::after {
  box-sizing: inherit;
}

.faq__title {
  margin: 0 0 1rem;
  font-size: 1.75rem;
  line-height: 1.25;
}

.faq__list {
  border-top: 1px solid var(--faq-border);
}

.faq__item {
  border-bottom: 1px solid var(--faq-border);
}

.faq__heading {
  margin: 0;
  font-size: 1.125rem;
  line-height: 1.4;
}

.faq__trigger {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 44px;
  margin: 0;
  padding: 1rem 0.75rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.faq__trigger:hover {
  background: var(--faq-hover);
}

.faq__trigger:focus-visible {
  z-index: 1;
  outline: 3px solid var(--faq-focus);
  outline-offset: 2px;
}

.faq__question {
  flex: 1 1 auto;
  min-width: 0;
}

.faq__icon {
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  transition: transform 200ms ease;
}

.faq__trigger[aria-expanded="true"] .faq__icon {
  transform: rotate(180deg);
}

.faq__panel {
  padding: 0 0.75rem 1rem;
}

.faq__panel[hidden] {
  display: none;
}

.faq__panel p {
  margin: 0 0 0.75rem;
}

.faq__panel p:last-child {
  margin-bottom: 0;
}

@media (prefers-color-scheme: dark) {
  .faq {
    --faq-fg: #f1f1f1;
    --faq-bg: #121212;
    --faq-border: #8f8f8f;
    --faq-hover: #1f2a3a;
    --faq-focus: #8ab4f8;
  }
}

@media (prefers-reduced-motion: reduce) {
  .faq__icon {
    transition: none;
  }
}

@media (forced-colors: active) {
  .faq__trigger:focus-visible {
    outline-color: Highlight;
  }

  .faq__item,
  .faq__list {
    border-color: CanvasText;
  }
}
`;

export default function FaqAccordion() {
  const baseId = useId();
  const headingId = `${baseId}-heading`;

  // Each panel opens and closes on its own, so several answers can be open at once.
  const [openItems, setOpenItems] = useState<boolean[]>(() =>
    SAMPLE_FAQS.map(() => false)
  );

  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggleItem = (index: number) => {
    setOpenItems((prev) =>
      prev.map((isOpen, i) => (i === index ? !isOpen : isOpen))
    );
  };

  const focusTrigger = (index: number) => {
    const total = SAMPLE_FAQS.length;
    const target = (index + total) % total; // wrap around at both ends
    triggerRefs.current[target]?.focus();
  };

  /*
   * Optional WAI-ARIA APG accordion keyboard support.
   * Enter and Space are handled natively by <button>, and Tab / Shift+Tab
   * follow the normal page order.
   *   ArrowDown / ArrowUp: move to the next or previous accordion header (wraps)
   *   Home / End: move to the first or last accordion header
   */
  const handleTriggerKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusTrigger(index + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusTrigger(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusTrigger(0);
        break;
      case "End":
        event.preventDefault();
        focusTrigger(SAMPLE_FAQS.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <section className="faq" aria-labelledby={headingId}>
      <style>{styles}</style>

      <h2 id={headingId} className="faq__title">
        Frequently asked questions
      </h2>

      <div className="faq__list">
        {SAMPLE_FAQS.map((item, index) => {
          const isOpen = openItems[index];
          const triggerId = `${baseId}-trigger-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <div className="faq__item" key={item.id}>
              {/* Each header is a real heading that contains a button, per the APG accordion pattern. */}
              <h3 className="faq__heading">
                <button
                  ref={(element) => {
                    triggerRefs.current[index] = element;
                  }}
                  id={triggerId}
                  type="button"
                  className="faq__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                  onKeyDown={(event) => handleTriggerKeyDown(event, index)}
                >
                  <span className="faq__question">{item.question}</span>
                  <svg
                    className="faq__icon"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M5 7.5 10 12.5 15 7.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </h3>

              {/*
               * The `hidden` attribute removes collapsed content from the
               * accessibility tree and the tab order. With only four panels,
               * role="region" is appropriate and gives each open answer a
               * labelled landmark.
               */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="faq__panel"
                hidden={!isOpen}
              >
                {item.answer.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
```
