import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './PartnerProfile.css'
import NotFound from '../../pages/NotFound'
import { useLeadership } from '../../data/leadership'
import { profileBySlug } from '../../data/partnerProfiles'

const slugify = (t: string): string => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const IconLinkedIn = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
)

const IconBack = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
)

export default function PartnerProfile() {
  const { slug = '' } = useParams()
  const profile = profileBySlug(slug)
  const { members, loading } = useLeadership()
  // pictures that did not load; the next choice is shown instead
  const [failed, setFailed] = useState<string[]>([])

  useEffect(() => { window.scrollTo({ top: 0 }) }, [slug])

  // the same person as listed on the Leadership page: role, city, LinkedIn and, if no portrait came with the profile, the photo
  const member = useMemo(
    () => (profile ? members.find((m) => m.name.trim().toLowerCase() === profile.siteName.trim().toLowerCase()) : undefined),
    [members, profile],
  )

  if (!profile) return <NotFound />

  const name = profile.siteName
  const adviser = !!member && member.roles.includes('Advisory Board Member') && !member.roles.includes('Partner')
  // an adviser is never shown with a partner's title
  const designation = adviser ? 'Advisory Board Member' : profile.designation
  const location = member?.location
  const linkedin = member?.linkedin
  // the photo already shown on the Leadership page; the one supplied with the profile only where that has none or is missing
  const portrait = loading
    ? undefined
    : [member?.image, profile.photo?.src].find((src): src is string => !!src && !failed.includes(src))
  const blend = !!portrait && portrait === profile.photo?.src && profile.photo.blend

  const toc: Array<[string, string]> = [['About', 'about']]
  if (profile.expertise?.length) toc.push(['Areas of expertise', 'expertise'])
  if (profile.sectors?.length) toc.push(['Sector experience', 'sectors'])
  if (profile.department) toc.push(['Department', 'department'])
  profile.sections.forEach((s) => toc.push([s.title, slugify(s.title)]))

  return (
    <div className="pp-page">
      {/* ════ TOP ════ */}
      <section className="pp-top">
        <div className="pp-container pp-top__grid">
          <div className="pp-top__text">
            <Link to="/about/leadership" className="pp-back"><IconBack /> Leadership Team</Link>
            <span className="pp-badge">{adviser ? 'Advisory Board Member' : (member?.role ?? 'Partner')}</span>
            <h1 className="pp-name">{name}</h1>
            <p className="pp-designation">{designation}</p>
            {profile.qualifications.length > 0 && (
              <p className="pp-creds">{profile.qualifications.join(' · ')}</p>
            )}
            {(profile.statement || profile.area) && (
              <p className="pp-area">
                {profile.statement ?? <><strong>Area of expertise: </strong>{profile.area}</>}
              </p>
            )}
            <div className="pp-actions">
              <Link to="/contact" className="pp-btn pp-btn--primary">Contact JHS</Link>
              {linkedin && (
                <a href={linkedin} target="_blank" rel="noopener noreferrer" className="pp-btn pp-btn--ghost" aria-label={`Connect with ${name} on LinkedIn`}>
                  <IconLinkedIn /> Connect
                </a>
              )}
            </div>
          </div>

          <div className={`pp-portrait ${blend ? 'pp-portrait--blend' : ''}`}>
            <div className="pp-portrait__frame">
              {portrait ? (
                <img src={portrait} alt={name} width={720} height={900} decoding="async" fetchPriority="high" onError={() => setFailed((f) => [...f, portrait])} />
              ) : (
                <div className="pp-portrait__initial" aria-hidden="true"><span>{name.charAt(0)}</span></div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ════ DETAIL ════ */}
      <section className="pp-body">
        <div className="pp-container pp-body__grid">
          <aside className="pp-side" aria-label="Professional information">
            <div className="pp-facts">
              <h2>{name}</h2>
              <p className="pp-facts__role">{designation}</p>
              <dl>
                {location && (<><dt>Office</dt><dd>{location}</dd></>)}
                {profile.experience && (<><dt>Post-qualification experience</dt><dd>{profile.experience}</dd></>)}
                {linkedin && (<><dt>LinkedIn</dt><dd><a href={linkedin} target="_blank" rel="noopener noreferrer">View profile</a></dd></>)}
              </dl>
              <Link to="/contact" className="pp-btn pp-btn--light">Contact JHS</Link>
            </div>

            {profile.qualifications.length > 0 && (
              <div className="pp-quals">
                <h2>Education and qualifications</h2>
                <ul>{profile.qualifications.map((q) => <li key={q}>{q}</li>)}</ul>
              </div>
            )}

            {toc.length > 1 && (
              <nav className="pp-toc" aria-label="On this page">
                <ul>{toc.map(([label, id]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
              </nav>
            )}
          </aside>

          <div className="pp-main">
            <section id="about" className="pp-block">
              <h2 className="pp-h2">About {profile.firstName}</h2>
              {profile.about.map((t, i) => (
                <p key={i} className={i === 0 && t.length < 280 ? 'pp-lead' : 'pp-text'}>{t}</p>
              ))}
            </section>

            {profile.expertise && profile.expertise.length > 0 && (
              <section id="expertise" className="pp-block">
                <h2 className="pp-h2">Areas of Expertise</h2>
                <div className="pp-expertise">
                  {profile.expertise.map((a) => (
                    <article key={a.title} className="pp-expertise__item">
                      <h3>{a.title}</h3>
                      <p>{a.text}</p>
                      {a.focus && (
                        <>
                          <h4>Focus areas</h4>
                          <ul>{a.focus.map((f) => <li key={f}>{f}</li>)}</ul>
                        </>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {profile.sectors && profile.sectors.length > 0 && (
              <section id="sectors" className="pp-block">
                <h2 className="pp-h2">Industry and Sector Experience</h2>
                <ul className="pp-chips">{profile.sectors.map((s) => <li key={s}>{s}</li>)}</ul>
              </section>
            )}

            {profile.department && (
              <section id="department" className="pp-block pp-dept">
                <h2>{profile.department.name}</h2>
                <p>Department specialisations</p>
                <ul>{profile.department.specialisms.map((s) => <li key={s}>{s}</li>)}</ul>
              </section>
            )}

            {profile.sections.map((s) => (
              <section key={s.title} id={slugify(s.title)} className="pp-block">
                <h2 className="pp-h2">{s.title}</h2>
                {s.text && <p className="pp-text">{s.text}</p>}
                {s.items && (
                  <ul className={s.items.every((i) => i.length <= 48) ? 'pp-chips pp-chips--grid' : 'pp-list'}>
                    {s.items.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
