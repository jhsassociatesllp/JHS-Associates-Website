import type { ReactElement } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Spotlight.css";

interface SpotlightItem {
  id: string;
  label: string;
  description: string;
  path: string;
  icon: ReactElement;
}

const spotlightItems: SpotlightItem[] = [
  {
    id: "ai-automation",
    label: "AI & Automation",
    description: "How JHS uses AI-enabled tools and workflow automation in assurance, tax and advisory work.",
    path: "/ai-automation",
    icon: (
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
        <rect x="9" y="9" width="6" height="6"></rect>
        <line x1="9" y1="1" x2="9" y2="4"></line>
        <line x1="15" y1="1" x2="15" y2="4"></line>
        <line x1="9" y1="20" x2="9" y2="23"></line>
        <line x1="15" y1="20" x2="15" y2="23"></line>
        <line x1="20" y1="9" x2="23" y2="9"></line>
        <line x1="20" y1="14" x2="23" y2="14"></line>
        <line x1="1" y1="9" x2="4" y2="9"></line>
        <line x1="1" y1="14" x2="4" y2="14"></line>
      </svg>
    ),
  },
  {
    id: "alumni",
    label: "Alumni Network",
    description: "Staying in touch with former members of the JHS team.",
    path: "/alumni",
    icon: (
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
        <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
      </svg>
    ),
  },
  {
    id: "solutions",
    label: "Strategic Solutions",
    description: "Assurance, tax, advisory and technology services brought together for a business requirement.",
    path: "/solutions",
    icon: (
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18h6"></path>
        <path d="M10 22h4"></path>
        <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"></path>
      </svg>
    ),
  },
];

export default function Spotlight() {
  const navigate = useNavigate();

  return (
    <section className="spotlight">
      <div className="spotlight__container">

        {/* Left Column: Heading & CTA */}
        <div className="spotlight__left">
          <span className="spotlight__eyebrow">SPOTLIGHT</span>
          <h2 className="spotlight__title">Technology, people and solutions</h2>
          <p className="spotlight__desc">
            Our work combines professional expertise with technology.
          </p>
          <button
            className="spotlight__cta"
            onClick={() => navigate('/about/leadership')}
          >
            VIEW LEADERSHIP
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14"></path>
              <path d="m13 6 6 6-6 6"></path>
            </svg>
          </button>
        </div>

        {/* Right Column: the three topics as cards */}
        <div className="spotlight__right">
          {spotlightItems.map((item) => (
            <Link key={item.id} to={item.path} className="spotlight__item">
              <span className="spotlight__icon">{item.icon}</span>
              <span className="spotlight__item-body">
                <h3 className="spotlight__item-title">{item.label}</h3>
                <p className="spotlight__item-desc">{item.description}</p>
              </span>
              <span className="spotlight__item-arrow" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14"></path>
                  <path d="m13 6 6 6-6 6"></path>
                </svg>
              </span>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
