import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { officeById, OFFICE_LIST } from '../../data/offices'
import { CONTACT_PHONE, FIRM_FRN, FIRM_NAME } from '../../data/firm'
import { useLeadership } from '../../data/leadership'
import './OfficePage.css'

const SERVICES = [
  { label: 'Audit & Assurance', to: '/services/assurance' },
  { label: 'Taxation', to: '/services/taxation' },
  { label: 'Consulting', to: '/services/consulting' },
  { label: 'Outsourcing', to: '/services/outsourcing' },
  { label: 'IT Assurance', to: '/services/it-assurance' },
  { label: 'SOC Attestation', to: '/services/soc-attestation' },
]

/** One office: address, how to reach it and the partners based in that city. */
export default function OfficePage({ officeId }: { officeId: string }) {
  const office = officeById(officeId)
  const { members } = useLeadership()
  // partner records carry a city, so they are only listed where the office is the city's one office
  const isOnlyOfficeInCity = OFFICE_LIST.filter((o) => o.city === office.city).length === 1
  const people = isOnlyOfficeInCity ? members.filter((m) => m.location.trim() === office.city) : []
  const others = OFFICE_LIST.filter((o) => o.id !== office.id && o.state === office.state)
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${FIRM_NAME}, ${office.address}`)}`
  const tel = CONTACT_PHONE.replace(/\s+/g, '')

  useEffect(() => { window.scrollTo({ top: 0 }) }, [officeId])

  return (
    <div className="office-page">
      <header className="office-hero">
        <p className="office-hero__eyebrow">{FIRM_NAME} · Chartered Accountants</p>
        <h1 className="office-hero__title">{office.name} Office</h1>
        <p className="office-hero__sub">{office.city}, {office.state}</p>
      </header>

      <div className="office-body">
        <section className="office-card" aria-labelledby="office-contact">
          <h2 id="office-contact">Address and contact</h2>
          <address>{office.address}</address>
          <dl>
            <div><dt>Email</dt><dd><a href={`mailto:${office.email}`}>{office.email}</a></dd></div>
            <div><dt>Telephone</dt><dd><a href={`tel:${tel}`}>{CONTACT_PHONE}</a></dd></div>
            <div><dt>Firm Registration No.</dt><dd>{FIRM_FRN}</dd></div>
          </dl>
          <div className="office-actions">
            <a className="office-btn" href={mapLink} target="_blank" rel="noopener noreferrer">View on map</a>
            <Link className="office-btn office-btn--ghost" to="/contact">Contact us</Link>
          </div>
        </section>

        <section className="office-card" aria-labelledby="office-services">
          <h2 id="office-services">Services</h2>
          <ul className="office-links">
            {SERVICES.map((s) => (
              <li key={s.to}><Link to={s.to}>{s.label}</Link></li>
            ))}
          </ul>
        </section>

        {people.length > 0 && (
          <section className="office-card office-card--wide" aria-labelledby="office-people">
            <h2 id="office-people">Partners and advisors in {office.city}</h2>
            <ul className="office-people">
              {people.map((m) => (
                <li key={m.id}>
                  <strong>{m.name}</strong>
                  <span>{m.creds}</span>
                  <span className="office-people__role">{m.role}</span>
                </li>
              ))}
            </ul>
            <Link className="office-more" to="/about/leadership">View the leadership team</Link>
          </section>
        )}

        <section className="office-card office-card--wide" aria-labelledby="office-others">
          <h2 id="office-others">Other offices in {office.state}</h2>
          <ul className="office-links office-links--row">
            {others.map((o) => (
              <li key={o.id}><Link to={o.path}>{o.name}</Link></li>
            ))}
            <li><Link to="/about/our-offices">All {OFFICE_LIST.length} offices</Link></li>
          </ul>
        </section>
      </div>
    </div>
  )
}
