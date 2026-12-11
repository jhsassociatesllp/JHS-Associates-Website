import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Consent } from '../../hooks/useConsent'
import { ConsentCheck } from './FormExtras'
import './ConsentBlock.css'

const PAGES: Record<string, string> = { 'Privacy Policy': '/privacy-policy', 'Terms & Conditions': '/terms-and-conditions' }

/** Turns the page names inside a consent line into links, leaving the words as they are. */
function withLinks(label: string): ReactNode[] {
  return label.split(/(Privacy Policy|Terms & Conditions)/).map((part, i) =>
    PAGES[part] ? <Link key={i} to={PAGES[part]} target="_blank" rel="noopener">{part}</Link> : part,
  )
}

interface Props {
  consent: Consent
  id: string
  error?: string
  /** Called after any tick, so a form can clear its error message. */
  onTick?: () => void
  /** What to show when the notices are off. Defaults to the usual single tick. */
  fallback?: ReactNode
  /** false for a tick that sits inside another form and must not stop that form being sent. */
  blocksForm?: boolean
  /** Ticks the form shows itself, next to the field they belong to. */
  skip?: string[]
}

/** The notice, then one unticked box per purpose. */
export default function ConsentBlock({ consent, id, error, onTick, fallback, blocksForm = true, skip = [] }: Props) {
  const { notice } = consent

  if (!notice) {
    if (fallback !== undefined) return <>{fallback}</>
    if (!consent.legacyVersion) return null
    return <ConsentCheck id={id} checked={consent.checked} error={error} onChange={(v) => { consent.setChecked(v); onTick?.() }} />
  }

  return (
    <div className="cn">
      <div className="cn-notice" role="group" aria-labelledby={`${id}-title`}>
        <p className="cn-title" id={`${id}-title`}>How we use your data</p>
        {consent.languages.length > 1 && (
          <div className="cn-lang" role="group" aria-label="Language of this notice">
            {consent.languages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                lang={lang.code}
                className={consent.language === lang.code ? 'cn-lang__btn cn-lang__btn--on' : 'cn-lang__btn'}
                aria-pressed={consent.language === lang.code}
                onClick={() => consent.setLanguage(lang.code)}
              >
                {lang.label}
              </button>
            ))}
          </div>
        )}
        {consent.unavailable && consent.availability && <p className="cn-unavailable" role="status">{consent.availability}</p>}
        <dl lang={consent.unavailable ? 'en' : consent.language}>
          {notice.notice.map((part) => (
            <div key={part.heading}>
              <dt>{part.heading}</dt>
              <dd>{part.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      {notice.items.filter((item) => !skip.includes(item.id)).map((item) => (
        <ConsentItem key={item.id} consent={consent} id={id} itemId={item.id} onTick={onTick} blocksForm={blocksForm} />
      ))}
      {error && <span className="cn-error" role="alert">{error}</span>}
    </div>
  )
}

interface ItemProps {
  consent: Consent
  id: string
  itemId: string
  onTick?: () => void
  blocksForm?: boolean
  /** Makes the tick compulsory right now (for a tick that only applies when part of the form is filled in). */
  mustTick?: boolean
}

/** One purpose's tick. Shows nothing while the notices are off or the purpose is not in the notice. */
export function ConsentItem({ consent, id, itemId, onTick, blocksForm = true, mustTick = false }: ItemProps) {
  const item = consent.notice?.items.find((i) => i.id === itemId)
  if (!item) return null
  const required = item.required || mustTick
  return (
    <label className="cn-item" htmlFor={`${id}-${item.id}`} lang={consent.unavailable ? 'en' : consent.language}>
      <input
        id={`${id}-${item.id}`}
        type="checkbox"
        checked={consent.ticked.includes(item.id)}
        onChange={(e) => { consent.tick(item.id, e.target.checked); onTick?.() }}
        required={blocksForm && required}
        aria-required={required}
      />
      <span>
        {withLinks(item.label)} {required ? <b aria-hidden="true">*</b> : <em>(optional)</em>}
      </span>
    </label>
  )
}
