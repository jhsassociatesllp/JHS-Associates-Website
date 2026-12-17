import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLazyBackground } from '../../../hooks/useLazyBackground'
import { imageUrl } from '../../../utils/imageUrl'
import SimpleIcon from '../../common/SimpleIcon'
import './Logistics.css'
import SectorEngagement from '../shared/SectorEngagement'

gsap.registerPlugin(ScrollTrigger)

const HIGHLIGHTS = [
  {
    icon: <SimpleIcon type="logistics" size={40} />,
    title: 'Supply Chain Advisory',
    desc: 'Review of operations, costs and processes across the logistics network.',
  },
  {
    icon: <SimpleIcon type="compliance" size={40} />,
    title: 'Regulatory Compliance',
    desc: 'Support with transportation rules, GST requirements and customs procedures.',
  },
  {
    icon: <SimpleIcon type="analysis" size={40} />,
    title: 'Financial Analysis',
    desc: 'Financial modelling and route profitability analysis.',
  },
  {
    icon: <SimpleIcon type="globe" size={40} />,
    title: 'Cross-Border Logistics',
    desc: 'Advice on cross-border logistics, customs and multi-modal arrangements.',
  },
  {
    icon: <SimpleIcon type="tech" size={40} />,
    title: 'Digital Transformation',
    desc: 'Support with technology selection and implementation, from automation to analytics.',
  },
  {
    icon: <SimpleIcon type="document" size={40} />,
    title: 'Tax Advisory',
    desc: 'GST planning and transfer pricing advisory for logistics companies.',
  },
]

const WHY = [
  'Experience across logistics operations, from warehousing to last-mile delivery',
  'Tracking of transportation laws and GST changes that affect logistics businesses',
  'GST planning and compliance support for logistics companies',
  'Support with applications and filings before regulatory authorities',
  'Advisory support for logistics companies at different stages of growth',
]

export default function Logistics() {
  const hlRef = useRef<HTMLDivElement>(null)
  const whyRef = useRef<HTMLDivElement>(null)

  // Lazy load hero background image - using the Logistics1 image from uploads
  const { ref: heroBgRef, style: heroBgStyle, loaded: heroBgLoaded, className: heroBgClassName } = useLazyBackground(imageUrl('Logistics1.webp'))

  useEffect(() => {
    window.scrollTo(0, 0)

    const ctx = gsap.context(() => {
      /* Hero */
      gsap.fromTo(
        ['.log-hero__eyebrow', '.log-hero__title', '.log-hero__sub', '.log-hero__stats'],
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.15 }
      )

      /* Highlights cards */
      gsap.fromTo(
        '.log-card',
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: hlRef.current, start: 'top 82%' },
        }
      )

      /* Why list items */
      gsap.fromTo(
        '.log-why__item',
        { opacity: 0, x: -24 },
        {
          opacity: 1, x: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out',
          scrollTrigger: { trigger: whyRef.current, start: 'top 84%' },
        }
      )
    })

    return () => ctx.revert()
  }, [])

  return (
    <div className="log-page">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section
        className={`log-hero ${heroBgClassName}`}
        ref={heroBgRef}
        style={{
          ...heroBgStyle,
          backgroundImage: heroBgLoaded
            ? `linear-gradient(135deg, rgba(22, 41, 70, 0.75) 0%, rgba(34, 53, 82, 0.75) 100%), ${heroBgStyle.backgroundImage}`
            : 'linear-gradient(135deg, rgba(22, 41, 70, 0.75) 0%, rgba(34, 53, 82, 0.75) 100%), linear-gradient(45deg, #1e3a5f 0%, #2c5282 100%)',
          backgroundColor: '#1e3a5f' // Enhanced fallback
        }}
      >
        <div className="log-hero__inner">

          <h1 className="log-hero__title">
            Logistics &<br /><span>Supply Chain</span>
          </h1>

          <p className="log-hero__sub">
            Comprehensive financial, tax and strategic advisory for logistics companies,
            freight forwarders and supply chain operators  in India.
          </p>

        </div>
      </section>

      {/* ══════════════════════════════════════
          OVERVIEW STRIP
      ══════════════════════════════════════ */}
      <section className="log-overview container">
        <div className="log-overview__inner">
          <div className="log-overview__text">
            <span className="log-overview__tag">Our Approach</span>
            <h2 className="log-overview__title">
              Powering India's Logistics Revolution
            </h2>
            <p className="log-overview__body">
              India's logistics sector is transforming rapidly with digitalization,
              infrastructure development and regulatory reforms. JHS provides integrated
              advisory services combining financial expertise, tax optimization and
              operational insights to help logistics companies navigate growth,
              compliance and market opportunities with confidence.
            </p>
            <a href="/contact" className="log-btn log-btn--solid">
              Talk to Our Experts <SimpleIcon type="arrow-right" size={15} />
            </a>
          </div>
          <div className="log-overview__visual">
            <div className="log-overview__badge">
              <SimpleIcon type="logistics" size={48} className="simple-icon--primary" />
              <span className="log-overview__badge-label">End-to-end logistics advisory</span>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SERVICE HIGHLIGHTS
      ══════════════════════════════════════ */}
      <section className="log-highlights container" ref={hlRef}>
        <div className="log-section-hd">
          <h2 className="log-section-hd__title">What We Offer</h2>
          <p className="log-section-hd__sub">
            Specialized services designed for the unique challenges of logistics and supply chain operations.
          </p>
        </div>

        <div className="log-grid">
          {HIGHLIGHTS.map((h, i) => (
            <article key={i} className="log-card">
              <div className="log-card__accent" />
              <div className="log-card__icon">{h.icon}</div>
              <h3 className="log-card__title">{h.title}</h3>
              {/* <p className="log-card__desc">{h.desc}</p>
              <button className="log-card__cta" type="button">
                Learn More <SimpleIcon type="arrow-right" size={13} />
              </button> */}
            </article>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          WHY JHS
      ══════════════════════════════════════ */}
      <section className="log-why container" ref={whyRef}>
        <div className="log-why__inner">
          <div className="log-why__left">
            <span className="log-overview__tag">Experience</span>
            <h2 className="log-why__title">
              Our Work in Logistics
            </h2>
            <p className="log-why__sub">
              Areas of regulation and practice in which our teams support clients in this sector.
            </p>
            <a href="/contact" className="log-btn log-btn--ghost">
              Contact Us <SimpleIcon type="arrow-right" size={14} />
            </a>
          </div>

          <ul className="log-why__list">
            {WHY.map((item, i) => (
              <li key={i} className="log-why__item">
                <span className="log-why__item-dot" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>


      <SectorEngagement sectorKey="Logistics" sectorLabel="Logistics" />
      {/* ══════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════ */}

    </div>
  )
}