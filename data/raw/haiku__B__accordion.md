```tsx
import React, { useId, useRef, useState, KeyboardEvent } from "react";

type FaqItem = {
  question: string;
  answer: string;
};

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How long does shipping take?",
    answer:
      "Standard shipping takes 3 to 5 business days. Express shipping takes 1 to 2 business days.",
  },
  {
    question: "What is your return policy?",
    answer:
      "You can return most items within 30 days of delivery for a full refund, as long as they are unused and in their original packaging.",
  },
  {
    question: "Which payment methods do you accept?",
    answer:
      "We accept major credit cards, PayPal, and bank transfers.",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "Email support@example.com or use the contact form on our website. Our team replies within one business day.",
  },
];

const css = `
.faq {
  --faq-fg: #1a1a1a;
  --faq-bg: #ffffff;
  --faq-border: #5c5c5c;
  --faq-focus: #0b57d0;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--faq-fg);
  background: var(--faq-bg);
  max-width: 40rem;
  margin: 0 auto;
  padding: 1rem;
  line-height: 1.5;
}
.faq-title {
  font-size: 1.5rem;
  margin: 0 0 1rem;
}
.faq-item {
  border-bottom: 1px solid var(--faq-border);
}
.faq-heading {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}
.faq-trigger {
  display: flex;
  width: 100%;
  min-height: 44px;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  margin: 0;
  background: none;
  border: 0;
  color: inherit;
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.faq-trigger:focus-visible {
  outline: 3px solid var(--faq-focus);
  outline-offset: 2px;
}
.faq-icon {
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
  transition: transform 0.2s ease;
}
.faq-trigger[aria-expanded="true"] .faq-icon {
  transform: rotate(180deg);
}
.faq-panel {
  padding: 0 0 1rem;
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

export default function FaqAccordion() {
  const baseId = useId();
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const toggle = (index: number) => {
    setOpenIndexes((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  const focusItem = (index: number) => {
    const count = FAQ_ITEMS.length;
    const next = (index + count) % count;
    buttonRefs.current[next]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusItem(index + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusItem(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusItem(0);
        break;
      case "End":
        event.preventDefault();
        focusItem(FAQ_ITEMS.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <>
      <style>{css}</style>
      <section className="faq" aria-labelledby={`${baseId}-title`}>
        <h2 id={`${baseId}-title`} className="faq-title">
          Frequently asked questions
        </h2>
        {FAQ_ITEMS.map((item, index) => {
          const isOpen = openIndexes.includes(index);
          const buttonId = `${baseId}-button-${index}`;
          const panelId = `${baseId}-panel-${index}`;

          return (
            <div className="faq-item" key={panelId}>
              <h3 className="faq-heading">
                <button
                  ref={(el) => {
                    buttonRefs.current[index] = el;
                  }}
                  id={buttonId}
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                >
                  <span>{item.question}</span>
                  <svg
                    className="faq-icon"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M3 6l5 5 5-5"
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
    </>
  );
}
```
