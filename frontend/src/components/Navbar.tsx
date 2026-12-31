import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { User, LogOut } from "lucide-react";
import AccountMenu from "./common/AccountMenu";
import "./Navbar.css";
import { bundledUrl } from '../utils/imageUrl'
import { useSiteAuth } from '../context/SiteAuthContext'

// ─── Types ─────────────────────────────────────────────────────
interface SubItem {
  label: string;
  description?: string;
  href?: string;
  children?: RightItem[]; // ← Services & Sectors ke right-panel items
}

interface RightItem {
  label: string;
  description?: string;
  href?: string;
}

interface NavItem {
  id: string;
  label: string;
  subLabel?: string;
  subDesc?: string;
  subItems?: SubItem[];
  inlineExpand?: boolean; // ← true = Services & Sectors style
  href?: string;
}

// ─── Menu Data ─────────────────────────────────────────────────
const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
  },
  {
    id: "insights",
    label: "Insights",
    subLabel: "Insights",
    subDesc: "Access our latest thinking, research & perspectives.",
    subItems: [
      { label: "Resources", description: "Reports, Tools & Frameworks", href: '/resources' },
      { label: "White Papers", description: "In-depth Research & Analysis", href: '/white-papers' },
      { label: "Regulatory", description: "Compliance Updates & Regulatory Filings", href: '/regulatory' },
      { label: "Reg-Watch", description: "Regulatory changes tracked & explained", href: '/reg-watch' },
      { label: "Articles", description: "Expert authored deep-dives", href: '/articles' },
      { label: "Thought Leadership", description: "Leadership Perspectives", href: '/thought-leadership' },
      { label: "Case Studies", description: "Real-world transformation stories", href: '/case-studies' },
      { label: "Compliance Calendar 2026", description: "Every statutory due date, month by month", href: '/compliance-calendar-2026' },
      { label: "Newsletters", description: "Subscribe to our weekly digest", href: '/newsletters' },
      { label: "Podcasts", description: "Audio Insights on the go", href: '/podcasts' },
      { label: "Events", description: "Knowledge sessions and more — register to join", href: '/events' },
    ],
  },

  // ── SERVICES — inlineExpand: true ──────────────────────────
  {
    id: "services",
    label: "Services",
    inlineExpand: true,
    subLabel: "Our Services",
    subDesc: "Explore our comprehensive service offerings across India and Global markets.",
    subItems: [
      {
        label: "India",
        description: "Tailored solutions for the Indian market",
        children: [
          { label: "Assurance", description: "Statutory, Internal & Special purpose audits", href: '/services/assurance' },
          { label: "Consulting", description: "Holistic Advisory across functions", href: '/services/consulting' },
          { label: "IT Assurance", description: "Risk & Compliance", href: '/services/it-assurance' },
          { label: "Taxation ", description: "Direct & Indirect Tax Advisory", href: '/services/taxation' },
          { label: "Outsourcing ", description: "Finance & Accounting Outsourcing", href: '/services/outsourcing' },
          { label: "Corporate Finance", description: "End to end Corporate Finance Advisory covering Capital Markets, M&A, Valuations, Treasury and Infrastructure Advisory for businesses at every stage of growth.", href: '/services/corporate-finance' },
          { label: "Learning & Development", description: "Training programs on GST, Income Tax, Accounting Standards and Corporate Compliance to equip your teams with essential knowledge and skills.", href: '/services/learning-development' },
          { label: "Compliance & Governance", description: "Risk, Compliance and Corporate Governance Advisory.", href: '/services/compliance-learning' },
          { label: "Single Window Assistance", description: "", href: '/services/single-window-assistance' },
          { label: "SOC Attestation", description: "", href: '/services/soc-attestation' },
          { label: "Start-Ups & MSMEs", description: "Compliance, governance & accounting services", href: '/services/startups-msmes' },
        ],
      },
      // {
      //   label: "Global",
      //   description: "World-class advisory across geographies",
      //   children: [
      //     { label: "Assurance", description: "", href: '/services/assurance' },
      //     { label: "Taxation ", description: "", href: '/services/taxation' },
      //     { label: "Consulting", description: "", href: '/services/consulting' },
      //     { label: "Outsourcing", description: "", href: '/services/outsourcing' },
      //   ],
      // },
    ],
  },

  // ── SECTORS — inlineExpand: true ───────────────────────────
  {
    id: "sectors",
    label: "Sectors",
    inlineExpand: true,
    subLabel: "Our Sectors",
    subDesc: "Explore our specialized industry expertise across sectors.",
    subItems: [
      {
        label: "Media & Technology",
        description: "Navigating digital disruption",
        children: [
          { label: "Media", description: "Broadcasting, Publishing & Entertainment", href: '/sectors/media-technology/media' },
          { label: "IT System Audit", description: "Risk, Controls & Systems Assurance", href: '/sectors/media-technology/it-system-audit' },
          { label: "IT /ITeS", description: "Technology & IT-enabled services", href: '/sectors/media-technology/it-tes' },
        ],
      },
      {
        label: "Consumer",
        description: "FMCG to luxury retail",
        children: [
          { label: "FMCG", description: "Consumer goods & brand advisory", href: '/sectors/consumer/fmcg' },
          { label: "Retail", description: "Omnichannel & Retail Operations", href: '/sectors/consumer/retail' },
          { label: "Oil & Gas", description: "Upstream, Midstream & Downstream Advisory", href: '/sectors/consumer/oil-gas-industry' },
          { label: "Housing", description: "Affordable & Residential Housing Finance", href: '/sectors/consumer/housing' },
          { label: "Real Estate", description: "Property, REITs & Development Advisory", href: '/sectors/consumer/real-estate' },
          { label: "Commodity", description: "Trading, hedging & price risk", href: '/sectors/consumer/commodity' },
          { label: "Gems & Jewellery", description: "Manufacturing, Trade & Valuation", href: '/sectors/consumer/gems-jewellery' },
        ],
      },
      {
        label: "Financial Services",
        description: "Banking, capital & fintech",
        children: [
          { label: "Banking", description: "Retail & Corporate Banking", href: '/sectors/financial-services/banking' },
          { label: "Insurance", description: "Life, Health & General Insurance", href: '/sectors/financial-services/insurance' },
          { label: "Broking", description: "Equity, Commodity & Derivatives Broking", href: '/sectors/financial-services/broking' },
          { label: "Mutual Funds", description: "AMC Compliance & Fund Operations", href: '/sectors/financial-services/mutual-funds' },
          { label: "Digital Currency", description: "Crypto & Blockchain Advisory", href: '/sectors/financial-services/digital-currency' },
          { label: "Family Oriented Businesses", description: "Succession & Governance Planning", href: '/sectors/financial-services/family-oriented-businesses' },
          { label: "Portfolio Management", description: "PMS Structuring & Compliance", href: '/sectors/financial-services/portfolio-management' },
          { label: "Venture Capital", description: "Fund Structuring & Deal Advisory", href: '/sectors/financial-services/venture-capital' },
          { label: "NBFC", description: "Lending, Compliance & Risk Advisory", href: '/sectors/financial-services/nbfc' },
        ],
      },
      {
        label: "Others",
        description: "Cross-industry specialist practices",
        children: [
          { label: "Healthcare", description: "Policy, Delivery & Life Sciences", href: '/sectors/other/healthcare' },
          { label: "Constructions", description: "Infrastructure & Real Estate Projects", href: '/sectors/other/construction' },
          { label: "Manufacturing", description: "Industrial & Production Advisory", href: '/sectors/other/manufacturing' },
          { label: "Logistics", description: "Supply Chain & Transportation", href: '/sectors/other/logistics' },
          { label: "NGO", description: "Governance & Compliance for Non-Profits", href: '/sectors/other/ngo' },
        ],
      },
    ],
  },

  {
    id: "about",
    label: "About JHS",
    subLabel: "About JHS",
    subDesc: "The firm, its offices, people and careers.",
    subItems: [
      { label: "Our Story", description: "History since 1981", href: '/about/our-story' },
      { label: "Mission & Vision", description: "What guides our work", href: '/about/mission-vision' },
      { label: "Leadership Team", description: "Governance Council, Partners & Advisors", href: '/about/leadership' },
      { label: "Our Offices", description: "14 offices across India", href: '/about/our-offices' },
      { label: "Careers", description: "Open positions", href: '/about/careers' },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    href: '/contact',
  },
  {
    id: "book-appointment",
    label: "Appointments",
    href: '/book-appointment',
  },
];

/** Menu entries shown directly in the top bar on desktop (the logo already leads home). */
const PRIMARY_ITEMS = NAV_ITEMS.filter((n) => ['insights', 'services', 'sectors', 'about', 'contact'].includes(n.id));

/** True when the page being viewed belongs to this menu section (its own link or any link under it). */
const ownsPath = (item: NavItem, path: string): boolean => {
  const hit = (href?: string) => !!href && href !== '/' && (path === href || path.startsWith(href + '/'));
  if (hit(item.href)) return true;
  return (item.subItems ?? []).some((sub) => hit(sub.href) || (sub.children ?? []).some((c) => hit(c.href)));
};

// ─── Component ─────────────────────────────────────────────────
const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>(NAV_ITEMS[0].id);
  const [selectedId, setSelectedId] = useState<string>("insights");
  const { user, openAuthModal, logout } = useSiteAuth();
  // The home page shows the account chip in the hero's action row instead.
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const menuOpenRef = useRef(menuOpen);
  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  const lastScrollY = useRef(0);

  // Hover close timer — small delay so moving between burger and mega doesn't flicker close
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mobile Drill-Down State
  const [mobileState, setMobileState] = useState<{
    view: 'root' | 'l1' | 'l2';
    l1Id?: string;
    l2Label?: string;
  }>({ view: 'root' });

  const searchRef = useRef<HTMLInputElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 10);

      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        if (!menuOpenRef.current) setHidden(true);
      } else {
        setHidden(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      // Prevent background page scrolling
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      // Restore scrolling
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) setTimeout(() => searchRef.current?.focus(), 400);
  }, [menuOpen]);

  // clear any pending close timer on unmount
  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const openMenu = (section = 'insights') => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setActiveId(section);
    setSelectedId(section);
    setMobileState({ view: 'root' });
    setMenuOpen(true);
  };
  const closeMenu = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setMenuOpen(false);
    setTimeout(() => setMobileState({ view: 'root' }), 400);
  };

  // Close the mega menu on Escape and return focus to the trigger button
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
        burgerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  // ── HOVER OPEN/CLOSE HANDLERS (desktop) ──────────────────────
  const handleHoverOpen = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (!menuOpenRef.current) openMenu();
  };

  const handleHoverClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      closeMenu();
    }, 180); // small grace period to bridge the gap between navbar & mega
  };

  // When L1 nav changes, reset sub selection
  const handleNavHover = (id: string) => {
    setActiveId(id);
  };

  // Click = commit selection (stays highlighted even after hovering elsewhere)
  const handleNavClick = (id: string) => {
    setActiveId(id);
    setSelectedId(id);
  };

  const activeNavItem = NAV_ITEMS.find((n) => n.id === activeId) ?? NAV_ITEMS[0];
  const isInline = !!activeNavItem.inlineExpand;

  // Right panel content:
  // — normal items → show subItems directly in right panel
  const rightChildren: RightItem[] | SubItem[] | null = (() => {
    if (!isInline) {
      return activeNavItem.subItems ?? null;
    }
    return null;
  })();

  const rightTitle = activeNavItem.subLabel ?? activeNavItem.label;
  const rightDesc = activeNavItem.subDesc;

  // --- Mobile Derived State ---
  const mobileActiveL1 = NAV_ITEMS.find((n) => n.id === mobileState.l1Id) ?? NAV_ITEMS[0];
  const mobileL1Items = mobileActiveL1.subItems ?? [];
  const mobileActiveL2 = mobileState.l2Label
    ? mobileL1Items.find((s) => s.label === mobileState.l2Label)
    : null;
  const mobileL2Items = mobileActiveL2?.children ?? [];

  return (
    <>
      {/* ══════════════ TOP NAVBAR ══════════════ */}
      <header
        className={`nb ${isHome ? "nb--home" : ""} ${scrolled ? "nb--scrolled" : ""} ${menuOpen ? "nb--open" : ""} ${hidden ? "nb--hidden" : ""}`}
      >
        <div className="nb__left">
          <button
            ref={burgerRef}
            className={`nb__burger ${menuOpen ? "nb__burger--open" : ""}`}
            onClick={menuOpen ? closeMenu : () => openMenu()}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            <span className="nb__bar" />
            <span className="nb__bar" />
            <span className="nb__bar" />
          </button>

          <a href="/" className="nb__brand" onClick={closeMenu}>
            <img
              src={bundledUrl('jhs-associates-logo.webp')}
              alt="JHS & Associates LLP, Chartered Accountants"
              className="nb__logo"
              width={783}
              height={142}
            />
          </a>
        </div>

        <nav className="nb__primary" aria-label="Main sections">
          {PRIMARY_ITEMS.map((item) =>
            item.href ? (
              <Link
                key={item.id}
                to={item.href}
                className={`nb__primary-link ${ownsPath(item, pathname) ? "is-current" : ""}`}
                aria-current={ownsPath(item, pathname) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                className={`nb__primary-link ${ownsPath(item, pathname) ? "is-current" : ""}`}
                aria-haspopup="dialog"
                aria-current={ownsPath(item, pathname) ? "page" : undefined}
                onClick={() => openMenu(item.id)}
              >
                {item.label}
              </button>
            )
          )}
        </nav>

        {/* The home page puts its action buttons here (Proposal Enquiry, Join Our Team, language, login) */}
        <div className="nb__slot" id="nb-actions-slot" />
      </header>

      {/* Signed-in account chip: fixed top-right on inner pages */}
      {user && !isHome && !menuOpen && (
        <div className={`nb-account-fixed ${hidden ? "nb-account-fixed--hidden" : ""}`}>
          <AccountMenu />
        </div>
      )}

      {/* ══════════════ FULL-WIDTH MEGA MODAL ══════════════ */}
      <div
        className={`mega ${menuOpen ? "mega--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        onMouseEnter={handleHoverOpen}
        onMouseLeave={handleHoverClose}
      >
        {/* ── Modal top bar ── */}
        {/* <div className="mega__topbar">
          <div className="mega__topbar-search">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mega__search-ic">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={searchRef}
              type="text"
              placeholder="Type to search…"
              className="mega__search-inp"
            />
          </div>
        </div> */}

        {/* ── Body: LEFT | RIGHT ── */}
        <div className="mega__body">

          {/* ════ DESKTOP PANEL ════ */}
          <div className="mega__desktop">

            {/* ════ LEFT PANEL ════ */}
            <nav className="mega__left" aria-label="Main navigation">
              <ul className="mega__nav-list">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id} className="mega__nav-li">

                    {/* L1 button */}
                    {item.href ? (
                      <Link
                        to={item.href}
                        className={`mega__nav-btn ${activeId === item.id ? "mega__nav-btn--active" : ""}`}
                        onClick={closeMenu}
                        onMouseEnter={() => handleNavHover(item.id)}
                      >
                        <span className="mega__nav-label">{item.label}</span>
                      </Link>
                    ) : (
                      <button
                        className={`mega__nav-btn ${activeId === item.id ? "mega__nav-btn--active" : ""} ${selectedId === item.id ? "mega__nav-btn--selected" : ""}`}
                        onClick={() => handleNavClick(item.id)}
                        onMouseEnter={() => handleNavHover(item.id)}
                      >
                        <span className="mega__nav-label">{item.label}</span>
                        <svg aria-hidden="true"
                          className={`mega__nav-arr ${activeId === item.id && item.inlineExpand ? "mega__nav-arr--down" : ""}`}
                          width="14" height="14"
                          viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="2.5"
                        >
                          {/* Arrow down when inline-expanded, right otherwise */}
                          {activeId === item.id && item.inlineExpand
                            ? <polyline points="6 9 12 15 18 9" />
                            : <polyline points="9 18 15 12 9 6" />
                          }
                        </svg>
                      </button>
                    )}



                  </li>
                ))}
              </ul>
            </nav>

            {/* ════ RIGHT PANEL ════ */}
            <div className="mega__right" data-lenis-prevent>

              {/* Services/Sectors — show ALL items directly, grouped by subcategory */}
              {isInline && (
                <div className="mega__right-panel mega__right-panel--vis">
                  <div className="mega__right-hdr">
                    <p className="mega__right-title">
                      {activeNavItem.id === 'services' ? 'Our Services' : 'Our Sectors'}
                    </p>
                    <p className="mega__right-desc">
                      {activeNavItem.subDesc}
                    </p>
                    <div className="mega__right-rule" />
                  </div>

                  {activeNavItem.subItems?.map((group) => (
                    <div key={group.label} className="mega__group">
                      <p className="mega__group-title">{group.label}</p>
                      <div className="mega__simple-grid">
                        {(group.children ?? []).map((item) => (
                          <div key={item.label} className="mega__simple-item">
                            {item.href ? (
                              <Link
                                to={item.href}
                                className="mega__simple-link"
                                onClick={closeMenu}
                              >
                                <span className="mega__simple-title">{item.label}</span>
                                {item.description && <p>{item.description}</p>}
                              </Link>
                            ) : (
                              <div className="mega__simple-link">
                                <span className="mega__simple-title">{item.label}</span>
                                {item.description && <p>{item.description}</p>}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Regular panels for non-inline items (Insights, Know Us, About Us, etc.) */}
              {!isInline && (
                <div className={`mega__right-panel ${rightChildren ? "mega__right-panel--vis" : ""}`}>
                  {/* Heading */}
                  {rightTitle && activeNavItem.subItems && (
                    <div className="mega__right-hdr">
                      <p className="mega__right-title">{rightTitle}</p>
                      {rightDesc && (
                        <p className="mega__right-desc">{rightDesc}</p>
                      )}
                      <div className="mega__right-rule" />
                    </div>
                  )}

                  {/* Simple grid like Know Us */}
                  {rightChildren && rightChildren.length > 0 && (
                    <div className="mega__simple-grid">
                      {(rightChildren as Array<{
                        label: string;
                        description?: string;
                        href?: string;
                      }>).map((item) => (
                        <div key={item.label} className="mega__simple-item">
                          {item.href ? (
                            <Link
                              to={item.href}
                              className="mega__simple-link"
                              onClick={closeMenu}
                            >
                              <span className="mega__simple-title">{item.label}</span>
                              {item.description && <p>{item.description}</p>}
                            </Link>
                          ) : (
                            <div className="mega__simple-link">
                              <span className="mega__simple-title">{item.label}</span>
                              {item.description && <p>{item.description}</p>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>

          {/* ════ MOBILE DRILL-DOWN PANEL ════ */}
          <div className="mega__mobile">
            <div
              className="mega__mobile-slider"
              style={{ transform: `translateX(-${mobileState.view === 'root' ? 0 : mobileState.view === 'l1' ? 100 : 200}%)` }}
            >

              {/* P0: ROOT (L1 categories) */}
              <div className="mega__mobile-panel">
                <div className="mega__mobile-account">
                  {user ? (
                    <>
                      <span className="mega__mobile-account-email">{user.email}</span>
                      <button type="button" className="mega__mobile-account-btn" onClick={() => { logout(); closeMenu(); }}>
                        <LogOut size={14} /> Sign Out
                      </button>
                    </>
                  ) : (
                    <button type="button" className="mega__mobile-account-btn" onClick={() => { openAuthModal(); closeMenu(); }}>
                      <User size={14} /> Account Login / Sign Up
                    </button>
                  )}
                </div>
                <ul className="mega__mobile-list">
                  {NAV_ITEMS.map((item) => (
                    <li key={item.id}>
                      {item.href ? (
                        <Link
                          to={item.href}
                          className="mega__mobile-btn"
                          onClick={closeMenu}
                        >
                          <span>{item.label}</span>
                        </Link>
                      ) : (
                        <button
                          className="mega__mobile-btn"
                          onClick={() => setMobileState({ view: 'l1', l1Id: item.id })}
                        >
                          <span>{item.label}</span>
                          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* P1: SECOND LEVEL */}
              <div className="mega__mobile-panel">
                <div className="mega__mobile-hdr">
                  <button className="mega__mobile-back" onClick={() => setMobileState({ view: 'root' })}>
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                    Back
                  </button>
                  <p className="mega__mobile-title">{mobileActiveL1.label}</p>
                </div>
                <ul className="mega__mobile-sublist">
                  {mobileL1Items.map((sub) => (
                    <li key={sub.label}>
                      {sub.children ? (
                        <button
                          className="mega__mobile-btn"
                          onClick={() => setMobileState({ view: 'l2', l1Id: mobileState.l1Id, l2Label: sub.label })}
                        >
                          <span>{sub.label}</span>
                          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </button>
                      ) : (
                        <Link className="mega__mobile-link" to={sub.href || '#'} onClick={closeMenu}>
                          <span className="name">{sub.label}</span>
                          {sub.description && <span className="desc">{sub.description}</span>}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* P2: THIRD LEVEL */}
              <div className="mega__mobile-panel">
                <div className="mega__mobile-hdr">
                  <button className="mega__mobile-back" onClick={() => setMobileState({ view: 'l1', l1Id: mobileState.l1Id })}>
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="15 18 9 12 15 6" />
                    </svg>
                    Back
                  </button>
                  <p className="mega__mobile-title">{mobileState.l2Label}</p>
                </div>
                <ul className="mega__mobile-sublist">
                  {mobileL2Items.map((child) => (
                    <li key={child.label}>
                      <Link className="mega__mobile-link" to={child.href || '#'} onClick={closeMenu}>
                        <span className="name">{child.label}</span>
                        {child.description && <span className="desc">{child.description}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Navbar;