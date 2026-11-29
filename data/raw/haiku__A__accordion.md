```tsx
import React, { useId, useState } from "react";

type FAQItem = {
  question: string;
  answer: string;
};

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What is your return policy?",
    answer:
      "You can return most items within 30 days of delivery. Items must be unused and in their original packaging. Start a return from your order history and we will email you a prepaid shipping label.",
  },
  {
    question: "How long does shipping take?",
    answer:
      "Standard shipping usually takes 3 to 5 business days. Express shipping takes 1 to 2 business days. You will receive a tracking link by email as soon as your order leaves our warehouse.",
  },
  {
    question: "Do you ship internationally?",
    answer:
      "Yes, we ship to more than 40 countries. International delivery times vary by destination, and import duties or taxes may apply at checkout depending on your local rules.",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "Our support team is available by email at any time and by phone on weekdays from 9 a.m. to 5 p.m. Eastern Time. We aim to reply to every message within one business day.",
  },
];

const css = `
.faq-accordion {
  max-width: 640px;
  margin: 0 auto;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1f2937;
}
.faq-item {
  border-bottom: 1px solid #d1d5db;
}
.faq-heading {
  margin: 0;
  font-size: 1rem;
}
.faq-trigger {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 0;
  background: none;
  border: none;
  font: inherit;
  font-weight: 600;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.faq-trigger:hover {
  color: #1d4ed8;
}
.faq-trigger:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
  border-radius: 4px;
}
.faq-icon {
  flex-shrink: 0;
  font-size: 1.25rem;
  line-height: 1;
  transition: transform 0.2s ease;
}
.faq-icon.open {
  transform: rotate(45deg);
}
.faq-panel {
  padding: 0 0 1rem;
}
.faq-panel p {
  margin: 0;
  line-height: 1.6;
  color: #4b5563;
}
@media (prefers-reduced-motion: reduce) {
  .faq-icon {
    transition: none;
  }
}
`;

export default function FAQAccordion() {
  const [openItems, setOpenItems] = useState<Set<number>>(() => new Set());
  const baseId = useId();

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

  return (
    <section className="faq-accordion" aria-label="Frequently asked questions">
      <style>{css}</style>
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openItems.has(index);
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;

        return (
          <div className="faq-item" key={index}>
            <h3 className="faq-heading">
              <button
                id={buttonId}
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className={isOpen ? "faq-icon open" : "faq-icon"}
                >
                  +
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="faq-panel"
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
