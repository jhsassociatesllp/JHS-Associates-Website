import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import "./Hero.css";
import { bundledUrl, imageUrl } from '../utils/imageUrl'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { FIRM_DESIGNATION, FIRM_NAME } from '../data/firm'
import { useSiteAuth } from '../context/SiteAuthContext'
import AccountMenu from '../components/common/AccountMenu'
import { EventMarquee } from './UpcomingEvent'

interface Card {
  id: number;
  image: string;
  category: string;
  meta: string;
  title: string;
  hoverTitle: string;
  hoverDescription: string;
  route: string;
}

/* ─── API base — same convention used by the Excellencia/Regulatory/
   White Papers listing pages ────────────────────────────────────── */
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

interface ExcellenciaEntry {
  heading: string;
  short_description: string;
  image_id?: string;
  button_url?: string;
  created_at?: string;
}
interface RegulatoryEntry {
  title: string;
  short_description: string;
  image_id?: string;
  created_at?: string;
}
interface PodcastEntry {
  title: string;
  description: string;
  guest?: string | null;
  platform: string;
  image_id?: string | null;
  published_on?: string;
  created_at?: string;
}
interface RegWatchEntry {
  title: string;
  summary: string;
  regulator: string;
  image_id?: string | null;
  published_on?: string;
  created_at?: string;
}
interface WhitePaperEntry {
  title: string;
  short_description: string;
  image_id?: string;
  created_at?: string;
}

/** The publication date shown on a slide, e.g. "18 Nov 2026" (blank when the entry has none). */
const dateOf = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '';

/** Slide caption: section, then who and when, leaving out whatever is unknown. */
const metaLine = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ');

// These three IDs are the ones swapped out for the latest admin-uploaded
// content; the "STRATEGIC LEADERSHIP BRIEFING" card (id 1) has no matching
// admin-managed category, so it stays static.
const EXCELLENCIA_CARD_ID = 3;
const REGULATORY_CARD_ID = 2;
const WHITEPAPER_CARD_ID = 7;
const REGWATCH_CARD_ID = 8;
const PODCAST_CARD_ID = 9;


const mapExcellenciaEntry = (entry: ExcellenciaEntry): Card => ({
  id: EXCELLENCIA_CARD_ID,
  image: entry.image_id ? `${API_BASE}/excellencia/image/${entry.image_id}` : imageUrl('Card3.webp'),
  category: "KNOWLEDGE LIBRARY",
  meta: metaLine('KNOWLEDGE LIBRARY', dateOf(entry.created_at)),
  title: entry.heading,
  hoverTitle: entry.heading,
  hoverDescription: entry.short_description,
  // route: entry.button_url || "/excellencia",
  route: "/excellencia",
});

const mapRegulatoryEntry = (entry: RegulatoryEntry): Card => ({
  id: REGULATORY_CARD_ID,
  image: entry.image_id ? `${API_BASE}/regulatory/image/${entry.image_id}` : imageUrl('Card1.webp'),
  category: "REGULATORY",
  meta: metaLine('REGULATORY UPDATE', dateOf(entry.created_at)),
  title: entry.title,
  hoverTitle: entry.title,
  hoverDescription: entry.short_description,
  route: "/regulatory",
});

const mapPodcastEntry = (entry: PodcastEntry): Card => ({
  id: PODCAST_CARD_ID,
  image: entry.image_id ? `${API_BASE}/podcasts/image/${entry.image_id}` : imageUrl('Card3.webp'),
  category: "PODCAST",
  meta: metaLine('PODCAST', entry.platform.toUpperCase(), dateOf(entry.published_on || entry.created_at)),
  title: entry.title,
  hoverTitle: entry.title,
  hoverDescription: entry.guest ? `With ${entry.guest}. ${entry.description}` : entry.description,
  route: "/podcasts",
});

const mapRegWatchEntry = (entry: RegWatchEntry): Card => ({
  id: REGWATCH_CARD_ID,
  image: entry.image_id ? `${API_BASE}/reg-watch/image/${entry.image_id}` : imageUrl('Regulatory-bg-img.webp'),
  category: "REG-WATCH",
  meta: metaLine('REG-WATCH', entry.regulator.toUpperCase(), dateOf(entry.published_on || entry.created_at)),
  title: entry.title,
  hoverTitle: entry.title,
  hoverDescription: entry.summary,
  route: "/reg-watch",
});

const mapWhitePaperEntry = (entry: WhitePaperEntry): Card => ({
  id: WHITEPAPER_CARD_ID,
  image: entry.image_id ? `${API_BASE}/whitepapers/image/${entry.image_id}` : imageUrl('Fainance-report.webp'),
  category: "WHITE PAPER",
  meta: metaLine('WHITE PAPER', dateOf(entry.created_at)),
  title: entry.title,
  hoverTitle: entry.title,
  hoverDescription: entry.short_description,
  route: "/white-papers",
});

// Fallback content shown until the latest entries load (or if the API is
// unreachable) so the carousel never renders empty.
const DEFAULT_CARDS: Card[] = [
  {
    id: 1,
    image: bundledUrl('insight-data-governance.webp'),
    category: "STRATEGIC LEADERSHIP BRIEFING",
    meta: "STRATEGIC LEADERSHIP BRIEFING · DATA GOVERNANCE",
    title: "The Rule 6 Maze: A Perspective for CEOs and Chairpersons",
    hoverTitle: "The Rule 6 Maze: A Perspective for CEOs and Chairpersons",
    hoverDescription:
      "The Rule 6 MazeFor too long, data privacy was treated as an operational footnote—a line item in SOPs and compliance checklists, buried within legal and IT departments and reviewed by Boards only as a quarterly formality.That era is over.With the notification of the DPDP Act (2023) and the subsequent DPDP Rules (2025), compliance is no longer optional. Rule 6 now stands as the 'elephant in the boardroom,explicitly requiring Data Fiduciaries to implement reasonable security safeguards.' This mandate extends beyond internal operations to include any processing conducted by third-party Data Processors, making the Fiduciary legally accountable for preventing breaches across the entire data lifecycle.",
    route: "/resources/data-governance-rule-6",
  },
  {
    id: REGULATORY_CARD_ID,
    image: imageUrl('Card1.webp'),
    category: "REGULATORY",
    meta: "REGULATORY UPDATE",
    title: "Maharashtra Introduces Digital Partnership Firm Registration",
    hoverTitle: "Maharashtra Introduces Digital Partnership Firm Registration",
    hoverDescription:
      "Discover the latest amendments that modernize partnership firm registration in Maharashtra with a completely online process, making registration simpler, faster, and more accessible for entrepreneurs.",
    route: "/regulatory",
  },
  {
    id: REGWATCH_CARD_ID,
    image: imageUrl('Regulatory-bg-img.webp'),
    category: "REG-WATCH",
    meta: "REG-WATCH · REGULATORY RADAR",
    title: "Reg-Watch: Regulatory changes tracked and explained by JHS",
    hoverTitle: "JHS Reg-Watch",
    hoverDescription:
      "Circulars, notifications and rule changes from SEBI, RBI, MCA, GST, Income Tax and more — tracked by JHS and explained in plain language, so you always know what changed and what to do next.",
    route: "/reg-watch",
  },

  {
    id: EXCELLENCIA_CARD_ID,
    image: imageUrl('Card3.webp'),
    category: "KNOWLEDGE LIBRARY",
    meta: "KNOWLEDGE LIBRARY",
    title: "Research, Benchmarks and Frameworks",
    hoverTitle: "Knowledge Library",
    hoverDescription:
      "A library of research, industry benchmarks and frameworks, with white papers, regulatory updates and guides prepared by JHS teams.",
    route: "/excellencia",
  },
  {
    id: PODCAST_CARD_ID,
    image: imageUrl('Card3.webp'),
    category: "PODCAST",
    meta: "PODCAST · CONVERSATIONS",
    title: "JHS Podcasts",
    hoverTitle: "JHS Podcasts",
    hoverDescription:
      "Audio conversations on tax, regulation and business topics with JHS partners and guests.",
    route: "/podcasts",
  },
  {
    id: WHITEPAPER_CARD_ID,
    image: imageUrl('Fainance-report.webp'),
    category: "WHITE PAPER",
    meta: "WHITE PAPER",
    title: "EU Upholds Google's €4.1 Billion Android Fine",
    hoverTitle: "EU Upholds Google's €4.1 Billion Android Fine",
    hoverDescription:
      "Read JHS Knowledge Desk's research paper analysing the CJEU's €4.1 billion Android antitrust ruling, its impact on global digital competition law, and the implications for India's competition and technology landscape.",
    route: "/white-papers",
  },
];

// Transition duration must match CSS --carousel-transition-duration (700ms)
const TRANSITION_MS = 700;
const AUTO_SLIDE_MS = 3500;

export default function Hero() {
  const [cards, setCards] = useState<Card[]>(DEFAULT_CARDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // Width / height of each card picture, so the card can lay itself out to suit its shape.
  const [pictureShapes, setPictureShapes] = useState<Record<string, number>>({});
  useEffect(() => {
    cards.forEach((card) => {
      const picture = new Image();
      picture.onload = () => {
        const shape = picture.naturalWidth / picture.naturalHeight;
        setPictureShapes((known) => (known[card.image] === shape ? known : { ...known, [card.image]: shape }));
      };
      picture.src = card.image;
    });
  }, [cards]);

  // On desktop the top bar is a full-width strip, so the action buttons sit inside it.
  // Below 1100px they stay in the hero as before.
  const [barSlot, setBarSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1100px)");
    const sync = () => setBarSlot(query.matches ? document.getElementById("nb-actions-slot") : null);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const [isAnimating, setIsAnimating] = useState(false);
  const autoSlideRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPausedRef = useRef(false);
  const navigate = useNavigate();
  const { user, openAuthModal } = useSiteAuth();

  // Touch Swipe Refs

  const totalCards = cards.length;

  useEffect(() => {
    cards.forEach((card) => {
      const picture = new Image();
      picture.src = card.image;
    });
  }, [cards]);

  // Pull the latest Excellencia / Regulatory / White Paper entries from the
  // admin-managed database and swap them into the matching carousel cards.
  // Each endpoint already returns newest-first, so entry [0] is "latest".
  // On any failure the DEFAULT_CARDS fallback set just stays in place.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const [excellencia, regulatory, whitepapers] = await Promise.all([
        fetch(`${API_BASE}/excellencia/`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
        fetch(`${API_BASE}/regulatory/`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
        fetch(`${API_BASE}/whitepapers/`).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      ]);

      if (cancelled) return;

      setCards((prev) =>
        prev.map((card) => {
          if (card.id === EXCELLENCIA_CARD_ID && Array.isArray(excellencia) && excellencia.length > 0) {
            return mapExcellenciaEntry(excellencia[0]);
          }
          if (card.id === REGULATORY_CARD_ID && Array.isArray(regulatory) && regulatory.length > 0) {
            return mapRegulatoryEntry(regulatory[0]);
          }
          if (card.id === WHITEPAPER_CARD_ID && Array.isArray(whitepapers) && whitepapers.length > 0) {
            return mapWhitePaperEntry(whitepapers[0]);
          }
          return card;
        })
      );
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Reg-Watch loads on its own so a slow request for the other cards never delays it.
  // One quiet retry covers a momentary network / server hiccup; the default card stays otherwise.
  useEffect(() => {
    let cancelled = false;
    const load = (retry: boolean) =>
      fetch(`${API_BASE}/reg-watch/?limit=1`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((list: RegWatchEntry[]) => {
          if (cancelled || !Array.isArray(list) || list.length === 0) return;
          setCards((prev) => prev.map((card) => (card.id === REGWATCH_CARD_ID ? mapRegWatchEntry(list[0]) : card)));
        })
        .catch(() => {
          if (retry && !cancelled) window.setTimeout(() => load(false), 2000);
        });
    load(true);
    return () => {
      cancelled = true;
    };
  }, []);

  // Latest podcast episode — loaded on its own, with one quiet retry, like Reg-Watch.
  useEffect(() => {
    let cancelled = false;
    const load = (retry: boolean) =>
      fetch(`${API_BASE}/podcasts/?limit=1`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((list: PodcastEntry[]) => {
          if (cancelled || !Array.isArray(list) || list.length === 0) return;
          setCards((prev) => prev.map((card) => (card.id === PODCAST_CARD_ID ? mapPodcastEntry(list[0]) : card)));
        })
        .catch(() => {
          if (retry && !cancelled) window.setTimeout(() => load(false), 2000);
        });
    load(true);
    return () => {
      cancelled = true;
    };
  }, []);

  const nextSlide = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % totalCards);
    setTimeout(() => setIsAnimating(false), TRANSITION_MS);
  }, [isAnimating, totalCards]);

  const prevSlide = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + totalCards) % totalCards);
    setTimeout(() => setIsAnimating(false), TRANSITION_MS);
  }, [isAnimating, totalCards]);

  // Use a ref to always have the latest nextSlide without recreating the interval
  const nextSlideRef = useRef(nextSlide);
  useEffect(() => {
    nextSlideRef.current = nextSlide;
  }, [nextSlide]);

  // Single stable auto-slide interval — does not restart on index change
  const startAutoSlide = useCallback(() => {
    if (autoSlideRef.current) clearInterval(autoSlideRef.current);
    autoSlideRef.current = setInterval(() => {
      if (!isPausedRef.current) {
        nextSlideRef.current();
      }
    }, AUTO_SLIDE_MS);
  }, []);

  useEffect(() => {
    startAutoSlide();
    return () => {
      if (autoSlideRef.current) clearInterval(autoSlideRef.current);
    };
  }, [startAutoSlide]);

  const pauseAutoSlide = useCallback(() => {
    isPausedRef.current = true;
  }, []);

  const resumeAutoSlide = useCallback(() => {
    isPausedRef.current = false;
  }, []);

  // --- SWIPE / DRAG HANDLERS ---
  // Pointer events cover a finger, a mouse drag and a pen with one code path, and treat a swipe
  // to the left and a swipe to the right exactly the same way. A mostly vertical drag is left
  // alone so the page still scrolls (CSS `touch-action: pan-y` hands us the horizontal moves).
  const dragRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const draggedRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    draggedRef.current = false;
    pauseAutoSlide();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (d && d.id === e.pointerId && Math.abs(e.clientX - d.x) > 10) draggedRef.current = true;
  };

  // A swipe always responds right away (it is not held back by an automatic slide that has just
  // happened), and the automatic timer starts again afterwards so it cannot jump straight after.
  const slideByUser = (direction: 1 | -1) => {
    setCurrentIndex((prev) => (prev + direction + totalCards) % totalCards);
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), TRANSITION_MS);
    startAutoSlide();
  };

  const finishDrag = (e: React.PointerEvent, cancelled: boolean) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    if (!cancelled) {
      const dx = d.x - e.clientX;
      const dy = d.y - e.clientY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        slideByUser(dx > 0 ? 1 : -1);
      }
    }
    resumeAutoSlide();
  };

  // After a real drag, the click that follows must not also trigger a card's own click.
  const handleClickCapture = (e: React.MouseEvent) => {
    if (draggedRef.current) {
      e.stopPropagation();
      e.preventDefault();
      draggedRef.current = false;
    }
  };

  // Signed distance from currentIndex, wrapped the short way around the
  // loop (e.g. with 4 cards, index 3 is "-1" from index 0, not "+3").
  const getOffset = (index: number) => {
    let diff = index - currentIndex;
    const half = totalCards / 2;
    if (diff > half) diff -= totalCards;
    if (diff < -half) diff += totalCards;
    return diff;
  };

  const POSITION_BY_OFFSET = ["prev2", "prev", "current", "next", "next2"];

  // Where each card was on the previous render. A card that wraps round to the far side
  // (or comes back from hiding) must not fly across the carousel: it is moved instantly and
  // only its opacity animates.
  const [previousOffsets, setPreviousOffsets] = useState<Record<number, number>>({});
  useEffect(() => {
    const total = cards.length;
    const next: Record<number, number> = {};
    cards.forEach((c, i) => {
      let diff = i - currentIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      next[c.id] = diff;
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remembers the layout of the render that just finished
    setPreviousOffsets(next);
  }, [cards, currentIndex]);

  // Tapping a card in the row brings it to the centre.
  const jumpTo = (index: number) => {
    if (index === currentIndex) return;
    setCurrentIndex(index);
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), TRANSITION_MS);
    startAutoSlide();
  };

  const renderCard = (card: Card, index: number) => {
    const offset = getOffset(index);
    // Five cards are shown (two each side of the centre). Anything further out waits,
    // invisible, just outside the row on its own side.
    const gone = Math.abs(offset) > 2;
    const clamped = Math.max(-2, Math.min(2, offset));
    const position = POSITION_BY_OFFSET[clamped + 2];
    const before = previousOffsets[card.id];
    const jumped = before !== undefined && Math.abs(offset - before) > 2;

    const isHovered = hoveredCard === card.id;
    const isCenter = position === "current";
    const isSide = position === "prev" || position === "next";
    const showContent = isCenter || isSide;

    // Upright pictures fill the card. Wide ones are framed on a navy cover, and very narrow or
    // nearly square ones are shown whole over the blurred copy. Until the shape is known, fill.
    const shape = pictureShapes[card.image];
    const fit = shape > 1.15 ? "wide" : shape < 0.64 || shape > 0.85 ? "whole" : "fill";

    return (
      <article
        key={card.id}
        className={`hero__carousel-card hero__carousel-card--${position} hero__carousel-card--${fit} ${gone ? `hero__carousel-card--gone hero__carousel-card--gone-${offset < 0 ? "l" : "r"}` : ""} ${isHovered && isCenter ? "hero__carousel-card--hovered" : ""
          }`}
        style={{
          ...(jumped ? { transition: "opacity 0.35s ease" } : {}),
          ...(fit === "wide" ? { "--picture-shape": shape } : {}),
        } as React.CSSProperties}
        onClick={() => {
          if (!isCenter && !gone) jumpTo(index);
        }}
        onMouseEnter={() => {
          if (isCenter) {
            pauseAutoSlide();
            setHoveredCard(card.id);
          }
        }}
        onMouseLeave={() => {
          if (isCenter) {
            resumeAutoSlide();
            setHoveredCard(null);
          }
        }}
        tabIndex={isCenter ? 0 : -1}
      >
        {/* soft blurred copy behind, so the whole picture can be shown without empty edges */}
        <div
          className="hero__carousel-card-blur"
          aria-hidden="true"
          style={{ backgroundImage: `url(${card.image})` }}
        />

        {/* the picture itself */}
        <div
          className="hero__carousel-card-bg"
          style={{ backgroundImage: `url(${card.image})` }}
        />

        {/* Gradient overlay for text readability on side cards */}
        {isSide && <div className="hero__carousel-card-side-overlay" />}

        {/* Dark Gradient Overlay - Only for center card */}
        {isCenter && <div className="hero__carousel-card-overlay" />}

        {/* White Clean Overlay on Hover - Like BCG style */}
        {isCenter && (
          <div className="hero__carousel-card-hover-overlay">
            <div className="hero__carousel-card-hover-content">
              <span className="hero__carousel-card-hover-category">
                {card.category}
              </span>
              <h3 className="hero__carousel-card-hover-title">{card.hoverTitle}</h3>
              <p className="hero__carousel-card-hover-desc">{card.hoverDescription}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(card.route);
                }}
                className="hero__carousel-card-cta"
              >
                READ MORE
                <span className="hero__carousel-card-cta-arrow">→</span>
              </button>
            </div>
          </div>
        )}

        {/* Badge & Content - Visible on center, prev, and next cards */}
        {showContent && (
          <>
            {/* <div className={`hero__carousel-card-badge ${isHovered && isCenter ? "hero__carousel-card-badge--hidden" : ""}`}>
              {card.category}
            </div> */}
            <div className={`hero__carousel-card-content ${isSide ? "hero__carousel-card-content--side" : ""} ${isHovered && isCenter ? "hero__carousel-card-content--hidden" : ""}`}>
              <p className="hero__carousel-card-meta">{card.meta}</p>
              <h3 className="hero__carousel-card-title">{card.title}</h3>
            </div>
          </>
        )}
      </article>
    );
  };

  const heroActions = (
    <div className="hero__actions">
      <button
        className="hero__action-btn hero__action-btn--navy hero__action-btn--desktop-only"
        onClick={() => navigate("/request-proposal")}
      >
        Proposal Enquiry
      </button>
      <button
        className="hero__action-btn hero__action-btn--solid hero__action-btn--desktop-only"
        onClick={() => navigate("/about/careers")}
      >
        Join Our Team
      </button>
      <LanguageSwitcher />
      {user ? (
        <AccountMenu className="nb__account--hero" />
      ) : (
        <button
          className="hero__action-btn hero__action-btn--outline hero__action-btn--desktop-only"
          onClick={() => openAuthModal()}
          title="Password-protected website account"
        >
          Account Login
        </button>
      )}
    </div>
  );

  return (
    <section className="hero">
      <div className="hero__bg" aria-hidden="true" />
      <EventMarquee />

      {/* Top-right action buttons (in the top bar on desktop) */}
      {barSlot ? createPortal(heroActions, barSlot) : heroActions}

      {/* Header */}
      <div className="hero__header">
        <span className="hero__eyebrow">WELCOME TO JHS</span>
        <h1 className="hero__headline">
          <span className="hero__headline-part hero__headline-part--lead">{FIRM_NAME}</span>{" "}
          <span className="hero__headline-part">{FIRM_DESIGNATION}</span>{" "}
          <span className="hero__headline-part">Audit, Tax and Advisory</span>
        </h1>
        {/* <span className="hero__badge">RESPONSIBLE AI</span> */}
      </div>

      {/* Phones only: the top buttons are hidden there, so the calendar gets its own button under the heading */}
      <div className="hero__mobile-cta">
        <button type="button" className="hero__mobile-cta-btn" onClick={() => navigate("/compliance-calendar-2026")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
          Compliance Calendar 2026
        </button>
      </div>

      {/* Carousel */}
      <div className="hero__carousel">
        <div
          className="hero__carousel-container"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") finishDrag(e, false); }}
          onClickCapture={handleClickCapture}
        >
          <div className="hero__carousel-track">
            {cards.map((card, index) => renderCard(card, index))}
          </div>
        </div>

        <div className="hero__carousel-dots">
          {cards.map((_, idx) => (
            <button
              key={idx}
              className={`hero__carousel-dot ${idx === currentIndex ? "hero__carousel-dot--active" : ""
                }`}
              onClick={() => {
                pauseAutoSlide();
                setCurrentIndex(idx);
                setTimeout(resumeAutoSlide, 3000);
              }}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
        <div className="hero__spotlight-controls">
          {/* <button className="hero__spotlight-pause" aria-label="Pause">
            <span />
            <span />
          </button> */}
          <button className="hero__spotlight-arrow" onClick={prevSlide} aria-label="Previous">‹</button>
          <button className="hero__spotlight-arrow" onClick={nextSlide} aria-label="Next">›</button>
        </div>
      </div>
      {/* ── Spotlight Tab Section ── */}
      {/* <div className="hero__spotlight">
        <div className="hero__spotlight-title">JHS SPOTLIGHT</div>
        <nav className="hero__spotlight-tabs">
          {["AI & Automation", "Alumni", "Solutions"].map((tab) => (
            <button
              key={tab}
              className="hero__spotlight-tab"
              onClick={() => {
                if (tab === "AI & Automation") navigate("/ai-automation");
                else if (tab === "Alumni") navigate("/alumni");
                else if (tab === "Solutions") navigate("/solutions");
              }}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div> */}
    </section>

  );
}