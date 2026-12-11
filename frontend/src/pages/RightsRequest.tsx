import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, MailCheck } from 'lucide-react'
import { CharCount, Honeypot } from '../components/common/FormExtras'
import ConsentBlock from '../components/common/ConsentBlock'
import { useConsent } from '../hooks/useConsent'
import { useTurnstile } from '../components/common/useTurnstile'
import { FORM_CONSENT_VERSION } from '../data/consent'
import { BOARD_COMPLAINT, PRIVACY_RIGHTS, RESPONSE_STANDARD } from '../data/privacyRights'
import './RightsRequest.css'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

const ABOUT = [
  ['enquiry', 'I sent an enquiry'],
  ['job_application', 'I applied for a job'],
  ['update_emails', 'I receive update emails'],
  ['account', 'I have a website account'],
  ['event', 'I registered for an event'],
  ['other', 'Something else'],
] as const

const EMPTY = { request_type: '', name: '', email: '', phone: '', description: '' }

/** The server answers either with one sentence or with a list of field problems. */
async function errorText(res: Response): Promise<string> {
  try {
    const { detail } = await res.json()
    if (Array.isArray(detail)) return detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join('. ')
    if (detail) return String(detail)
  } catch { /* not JSON */ }
  return 'Something went wrong. Please try again.'
}

/** Opened from the link in the acknowledgement email: /rights-and-grievance#confirm=REFERENCE.TOKEN */
function Confirm({ value }: { value: string }) {
  const [reference, token = ''] = value.split('.')
  const [state, setState] = useState<'ask' | 'working' | 'done'>('ask')
  const [error, setError] = useState('')

  // only on a button press, never just by opening the link (mail scanners open links automatically)
  const confirm = async () => {
    setState('working')
    setError('')
    try {
      const res = await fetch(`${API_BASE}/rights/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference_id: reference, token }),
      })
      if (!res.ok) throw new Error(await errorText(res))
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setState('ask')
    }
  }

  return (
    <div className="rr-card rr-card--center">
      <span className="rr-icon">{state === 'done' ? <CheckCircle2 size={30} /> : <MailCheck size={28} />}</span>
      <h2>{state === 'done' ? 'Your request is confirmed' : 'Confirm your request'}</h2>
      <p>Reference ID: <strong>{reference}</strong></p>
      {state === 'done' ? (
        <p>{RESPONSE_STANDARD}</p>
      ) : (
        <button type="button" className="rr-submit" onClick={confirm} disabled={state === 'working'}>
          {state === 'working' ? 'Please wait…' : 'Confirm my request'}
        </button>
      )}
      {error && <p className="rr-error" role="alert">{error}</p>}
    </div>
  )
}

function RequestForm() {
  const [form, setForm] = useState(EMPTY)
  const [about, setAbout] = useState<string[]>([])
  const consent = useConsent('rights_request', FORM_CONSENT_VERSION)
  const [honeypot, setHoneypot] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const turnstile = useTurnstile()

  const chosen = PRIVACY_RIGHTS.find((r) => r.id === form.request_type)
  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (consent.problem) return setError(consent.problem)
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE}/rights/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form, about, ...consent.payload,
          website: honeypot, cf_turnstile_token: turnstile.token || undefined,
        }),
      })
      if (!res.ok) throw new Error(await errorText(res))
      setReference((await res.json()).reference_id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      turnstile.reset()
    } finally {
      setBusy(false)
    }
  }

  if (reference) {
    return (
      <div className="rr-card rr-card--center" role="status">
        <span className="rr-icon"><CheckCircle2 size={30} /></span>
        <h2>We have received your request</h2>
        <p>Your reference ID is <strong className="rr-ref">{reference}</strong></p>
        <p>We have emailed it to you. Please open that email and press <strong>Confirm my request</strong>, so that we can act on it.</p>
        <p>{RESPONSE_STANDARD}</p>
      </div>
    )
  }

  return (
    <form className="rr-card" onSubmit={submit}>
      <label className="rr-field">
        <span>What would you like to do? *</span>
        <select value={form.request_type} onChange={set('request_type')} required>
          <option value="" disabled>Choose one</option>
          {PRIVACY_RIGHTS.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>
      </label>
      {chosen && <p className="rr-hint">{chosen.text}</p>}

      <div className="rr-two">
        <label className="rr-field">
          <span>Full name *</span>
          <input value={form.name} onChange={set('name')} required minLength={2} maxLength={100} autoComplete="name" />
        </label>
        <label className="rr-field">
          <span>Email *</span>
          <input type="email" value={form.email} onChange={set('email')} required maxLength={254} autoComplete="email" />
        </label>
      </div>
      <label className="rr-field">
        <span>Phone (optional)</span>
        <input type="tel" value={form.phone} onChange={set('phone')} maxLength={30} autoComplete="tel" />
      </label>

      <fieldset className="rr-about">
        <legend>This helps us find your records (optional)</legend>
        {ABOUT.map(([id, label]) => (
          <label key={id}>
            <input type="checkbox" checked={about.includes(id)}
              onChange={(e) => setAbout((a) => (e.target.checked ? [...a, id] : a.filter((x) => x !== id)))} />
            {label}
          </label>
        ))}
      </fieldset>

      <label className="rr-field">
        <span>Your request *</span>
        <textarea value={form.description} onChange={set('description')} required minLength={10} maxLength={2000} rows={6} />
        <CharCount value={form.description} max={2000} />
      </label>

      <Honeypot value={honeypot} onChange={setHoneypot} />
      <ConsentBlock consent={consent} id="rr-consent" />
      {turnstile.widget}
      {error && <p className="rr-error" role="alert">{error}</p>}
      <button type="submit" className="rr-submit" disabled={busy || (turnstile.enabled && !turnstile.token)}>
        {busy ? 'Sending…' : 'Send request'}
      </button>
    </form>
  )
}

export default function RightsRequest() {
  const { hash } = useLocation()
  const confirm = hash.startsWith('#confirm=') ? hash.slice('#confirm='.length) : ''

  useEffect(() => { window.scrollTo({ top: 0 }) }, [])

  return (
    <main className="rr">
      <header className="rr-hero">
        <span>Privacy</span>
        <h1>Exercise Your Rights / Raise a Grievance</h1>
      </header>
      <div className="rr-body">
        {confirm ? <Confirm value={confirm} /> : <RequestForm />}
        <aside className="rr-notes">
          <p>{RESPONSE_STANDARD}</p>
          <p>{BOARD_COMPLAINT}</p>
          <p>
            See sections 10 and 14 of our <Link to="/privacy-policy">Privacy Policy</Link> for your rights and our
            Grievance Officer.
          </p>
          <p>
            To report a security weakness in this website, use the contact in our{' '}
            <a href="/.well-known/security.txt">security.txt</a>.
          </p>
        </aside>
      </div>
    </main>
  )
}
