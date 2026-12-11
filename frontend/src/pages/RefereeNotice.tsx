import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CheckCircle2, MailCheck } from 'lucide-react'
import './RightsRequest.css'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

/** Opened from the link in the notice email: /referee-notice#object=FEEDBACK.REFEREE.TOKEN */
export default function RefereeNotice() {
  const { hash } = useLocation()
  const [feedback_id = '', ref_id = '', token = ''] = (hash.startsWith('#object=') ? hash.slice('#object='.length) : '').split('.')
  const [state, setState] = useState<'ask' | 'working' | 'done'>('ask')
  const [error, setError] = useState('')

  useEffect(() => { window.scrollTo({ top: 0 }) }, [])

  // only on a button press, never just by opening the link (mail scanners open links automatically)
  const erase = async () => {
    setState('working')
    setError('')
    try {
      const res = await fetch(`${API_BASE}/feedback/referee-objection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback_id, ref_id, token }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).detail || 'Something went wrong. Please try again.')
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setState('ask')
    }
  }

  return (
    <main className="rr">
      <header className="rr-hero">
        <span>Privacy</span>
        <h1>The details we hold about you</h1>
      </header>
      <div className="rr-body">
        <div className="rr-card rr-card--center">
          <span className="rr-icon">{state === 'done' ? <CheckCircle2 size={30} /> : <MailCheck size={28} />}</span>
          {!token ? (
            <p>This link is not complete. Please use the button in the email we sent you.</p>
          ) : state === 'done' ? (
            <>
              <h2>Your details have been erased</h2>
              <p>We will not contact you.</p>
            </>
          ) : (
            <>
              <h2>Erase my details</h2>
              <p>Press the button to have JHS erase the details a client gave us about you. We will not contact you.</p>
              <button type="button" className="rr-submit" onClick={erase} disabled={state === 'working'}>
                {state === 'working' ? 'Please wait…' : 'Erase my details'}
              </button>
            </>
          )}
          {error && <p className="rr-error" role="alert">{error}</p>}
        </div>
      </div>
    </main>
  )
}
