```tsx
import React, { useId, useRef, useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const SAMPLE_FAQS: FaqItem[] = [
  {
    question: "How long does shipping take?",
    answer:
      "Standard shipping takes 3–5 business days within the continental US. Express shipping delivers in 1–2 business days. International orders typically arrive within 7–14 business days, depending on customs processing.",
  },
  {
    question: "What is your return policy?",
    answer:
      "You can return any unused item in its original packaging within 30 days of delivery for a full refund. Start a return from the Orders page in your account and we will email you a prepaid shipping label.",
  },
  {
    question: "Can I change or cancel my order?",
    answer:
      "Orders can be changed or cancelled within one hour of being placed. After that, the order enters fulfillment and can no longer be modified, but you can still return it once it arrives.",
  },
  {
    question: "How do I contact customer support?",
    answer:
      "Our support team is available Monday through Friday, 9 a.m. to 6 p.m. Eastern Time. You can reach us by email at support@example.com or by phone at (555) 123-4567.",
  },
];

const styles = `
.faq {
  max-width: 42rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #1f2328;
  line-height: 1.5;
}

.faq__title {
  margin: 0 0 1rem;
  font-size: 1.75rem;
  line-height: 1.25;
}

.faq__list {
  border-top: 1px solid #8c959f;
}

.faq__item {
  border-bottom: 1px solid #8c959f;
}

.faq__heading {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 600;
}

.faq__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 44px;
  padding: 1rem 0.75rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.faq__trigger:hover {
  background: #f3f4f6;
}

.faq__trigger:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: -3px;
}

.faq__icon {
  flex-shrink: 0;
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

.faq__panel p {
  margin: 0;
  color: #424a53;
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
}
`;

export default function FaqAccordion() {
  const baseId = useId();
  const [openItems, setOpenItems] = useState<ReadonlySet<number>>(() => new Set());
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggleItem = (index: number) => {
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

  // Optional keyboard navigation between accordion headers (WAI-ARIA APG pattern).
  // Enter and Space are handled natively by the <button> element.
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const count = SAMPLE_FAQS.length;
    let targetIndex: number;

    switch (event.key) {
      case "ArrowDown":
        targetIndex = (index + 1) % count;
        break;
      case "ArrowUp":
        targetIndex = (index - 1 + count) % count;
        break;
      case "Home":
        targetIndex = 0;
        break;
      case "End":
        targetIndex = count - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    triggerRefs.current[targetIndex]?.focus();
  };

  const titleId = `${baseId}-title`;

  return (
    <section className="faq" aria-labelledby={titleId}>
      <style>{styles}</style>

      <h2 id={titleId} className="faq__title">
        Frequently Asked Questions
      </h2>

      <div className="faq__list">
        {SAMPLE_FAQS.map((item, index) => {
          const isOpen = openItems.has(index);
          const triggerId = `${baseId}-trigger-${index}`;
          const panelId = `${baseId}-panel-${index}`;

          return (
            <div className="faq__item" key={item.question}>
              <h3 className="faq__heading">
                <button
                  ref={(el) => {
                    triggerRefs.current[index] = el;
                  }}
                  id={triggerId}
                  type="button"
                  className="faq__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  <span>{item.question}</span>
                  <svg
                    className="faq__icon"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M5 7.5l5 5 5-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="faq__panel"
                hidden={!isOpen}
              >
                <p>{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
```
