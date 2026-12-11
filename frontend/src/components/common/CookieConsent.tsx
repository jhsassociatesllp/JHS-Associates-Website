import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cookie, Check } from 'lucide-react'
import {
  POLICY_VERSION,
  readConsent,
  saveConsent,
  syncPendingConsent,
  type Consent,
} from '../../utils/cookieConsent'
import { BANNER_INTRO, COOKIE_CATEGORIES } from '../../data/cookies'
import './CookieConsent.css'

export const OPEN_COOKIE_SETTINGS = 'jhs:open-cookie-settings'
export const DISCLAIMER_ACCEPTED = 'jhs:disclaimer-accepted'

export default function CookieConsent() {
  const [consent, setConsent] = useState<Consent | null>(() => readConsent())
  const [reopened, setReopened] = useState(false)
  const [customizing, setCustomizing] = useState(false)
  // OFF until the visitor switches it on (DPDP: consent needs a clear action); a saved choice is shown as saved
  const [preferences, setPreferences] = useState(() => readConsent()?.p ?? false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const onReopen = () => {
      const current = readConsent()
      setPreferences(current?.p ?? false)
      setCustomizing(true)
      setReopened(true)
    }
    window.addEventListener(OPEN_COOKIE_SETTINGS, onReopen)
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS, onReopen)
    }
  }, [])

  // a previous choice that never reached the server is re-sent once
  useEffect(() => { syncPendingConsent() }, [])

  const needsChoice = !consent || consent.v !== POLICY_VERSION
  // The cookie notice is the only pop-up shown when the site opens.
  const visible = reopened || needsChoice

  const choose = useCallback(async (status: 'accepted' | 'rejected' | 'custom', prefs: boolean) => {
    setSaving(true)
    const saved = await saveConsent(status, prefs)
    setConsent(saved)
    setSaving(false)
    setReopened(false)
    setCustomizing(false)
  }, [])

  if (!visible) return null

  return (
    <div className="ck-banner" role="dialog" aria-modal="false" aria-label="Cookie preferences">
      <div className="ck-card">
        <div className="ck-head">
          <span className="ck-icon"><Cookie size={18} /></span>
          <h2>Your cookie preferences</h2>
        </div>

        {!customizing ? (
          <p className="ck-text">
            {BANNER_INTRO} Read our{' '}
            <Link to="/privacy-policy">Privacy Policy</Link>.
          </p>
        ) : (
          <div className="ck-options">
            {COOKIE_CATEGORIES.map(({ id, banner }) => {
              if (!banner) return null
              const text = (
                <div>
                  <strong>{banner.title}</strong>
                  <p>{banner.description}</p>
                </div>
              )
              return id === 'necessary' ? (
                <div className="ck-option" key={id}>
                  {text}
                  <span className="ck-lock"><Check size={14} /> Always on</span>
                </div>
              ) : (
                <label className="ck-option ck-option--toggle" key={id}>
                  {text}
                  <input
                    type="checkbox"
                    className="ck-switch"
                    checked={preferences}
                    onChange={(e) => setPreferences(e.target.checked)}
                    aria-label="Allow preference cookies"
                  />
                </label>
              )
            })}
          </div>
        )}

        <div className="ck-actions">
          {!customizing ? (
            <>
              <button type="button" className="ck-btn ck-btn--primary" disabled={saving} onClick={() => choose('accepted', true)}>
                Accept all
              </button>
              <button type="button" className="ck-btn ck-btn--outline" disabled={saving} onClick={() => choose('rejected', false)}>
                Reject non-essential
              </button>
              <button type="button" className="ck-link" onClick={() => setCustomizing(true)}>
                Customize
              </button>
            </>
          ) : (
            <>
              <button type="button" className="ck-btn ck-btn--primary" disabled={saving} onClick={() => choose('custom', preferences)}>
                Save my choices
              </button>
              <button type="button" className="ck-btn ck-btn--outline" disabled={saving} onClick={() => choose('accepted', true)}>
                Accept all
              </button>
              {reopened ? (
                <button type="button" className="ck-link" onClick={() => { setReopened(false); setCustomizing(false) }}>
                  Cancel
                </button>
              ) : (
                <button type="button" className="ck-link" onClick={() => setCustomizing(false)}>
                  Back
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
