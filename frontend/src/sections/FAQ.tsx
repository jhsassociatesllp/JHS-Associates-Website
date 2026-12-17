import { useState } from "react";
import "./FAQ.css";
import { FAQS as faqs } from "../data/faq";

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleCategoryChange = (idx: number) => {
    setActiveCategory(idx);
    setOpenIndex(0);
  };

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const currentItems = faqs[activeCategory].items;

  return (
    <section className="faq" id="faq">
      <div className="faq__inner">
        {/* Header */}
        <div className="faq__header">
          <span className="faq__eyebrow">GOT QUESTIONS?</span>
          <h2 className="faq__heading">Frequently Asked Questions</h2>
          <p className="faq__sub">
            Everything you need to know about JHS — our
            services, how we work, and how we can help your business.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="faq__tabs" role="tablist" aria-label="FAQ Categories">
          {faqs.map((cat, idx) => (
            <button
              key={cat.label}
              role="tab"
              aria-selected={activeCategory === idx}
              className={`faq__tab ${activeCategory === idx ? "faq__tab--active" : ""}`}
              onClick={() => handleCategoryChange(idx)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Accordion */}
        <div className="faq__accordion" role="tabpanel">
          {currentItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`faq__item ${isOpen ? "faq__item--open" : ""}`}
              >
                <button
                  className="faq__question"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                >
                  <span className="faq__question-text">{item.q}</span>
                  <span className="faq__icon" aria-hidden="true">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {isOpen ? (
                        <line x1="5" y1="12" x2="19" y2="12" />
                      ) : (
                        <>
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </>
                      )}
                    </svg>
                  </span>
                </button>
                <div className="faq__answer-wrapper" style={{ maxHeight: isOpen ? "600px" : "0px" }}>
                  <p className="faq__answer">{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        {/* <div className="faq__cta">
          <p className="faq__cta-text">Still have questions? We're happy to help.</p>
          <a href="/contact" className="faq__cta-btn">Contact Us</a>
        </div> */}
      </div>
    </section>
  );
}
