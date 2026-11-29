```tsx
import React, { useId, useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const SAMPLE_FAQS: FaqItem[] = [
  {
    question: "What is your return policy?",
    answer:
      "You can return any unused item within 30 days of delivery for a full refund. Just contact our support team to receive a prepaid return label.",
  },
  {
    question: "How long does shipping take?",
    answer:
      "Standard shipping takes 3 to 5 business days. Expedited options are available at checkout and usually arrive within 1 to 2 business days.",
  },
  {
    question: "Do you ship internationally?",
    answer:
      "Yes, we ship to more than 40 countries. International delivery times and customs fees vary depending on the destination.",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "You can reach us by email or live chat, Monday through Friday from 9am to 6pm. We typically respond within one business day.",
  },
];

const styles = `
.faq-root {
  max-width: 640px;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1f2937;
}
.faq-title {
  font-size: 1.75rem;
  margin: 0 0 1rem;
}
.faq-item {
  border: 1px solid #d1d5db;
  border-radius: 8px;
  margin-bottom: 0.75rem;
  background: #ffffff;
  overflow: hidden;
}
.faq-heading {
  margin: 0;
  font-size: 1rem;
}
.faq-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  padding: 1rem 1.25rem;
  background: transparent;
  border: 0;
  font: inherit;
  font-weight: 600;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.faq-button:hover {
  background: #f3f4f6;
}
.faq-button:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: -3px;
}
.faq-icon {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  transition: transform 0.2s ease;
}
.faq-icon[data-open="true"] {
  transform: rotate(180deg);
}
.faq-panel {
  padding: 0 1.25rem 1rem;
  line-height: 1.6;
  color: #374151;
}
.faq-panel p {
  margin: 0;
}
@media (prefers-reduced-motion: reduce) {
  .faq-icon {
    transition: none;
  }
}
`;

const FaqAccordion: React.FC = () => {
  const baseId = useId();
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(new Set());

  const toggle = (index: number) => {
    setOpenIndexes((prev) => {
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
    <section className="faq-root" aria-labelledby={`${baseId}-title`}>
      <style>{styles}</style>
      <h2 id={`${baseId}-title`} className="faq-title">
        Frequently Asked Questions
      </h2>
      {SAMPLE_FAQS.map((item, index) => {
        const isOpen = openIndexes.has(index);
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div className="faq-item" key={index}>
            <h3 className="faq-heading">
              <button
                type="button"
                id={buttonId}
                className="faq-button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
              >
                <span>{item.question}</span>
                <svg
                  className="faq-icon"
                  data-open={isOpen}
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <polyline points="5,8 10,13 15,8" />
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
};

export default FaqAccordion;
```
