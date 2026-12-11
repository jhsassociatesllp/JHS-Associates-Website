import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useSiteAuth } from '../context/SiteAuthContext'
import { RIGHTS_PATH } from '../data/features'
import './RightsRequest.css'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

/** A signed-in visitor downloads their data or deletes their account. */
export default function MyAccount() {
  const { user, token, openAuthModal, logout } = useSiteAuth()
  const [confirm, setConfirm] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deleted, setDeleted] = useState(false)

  useEffect(() => { window.scrollTo({ top: 0 }) }, [])

  const download = async () => {
    setError('')
    try {
      const res = await fetch(`${API_BASE}/account/export`, { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error()
      const url = URL.createObjectURL(await res.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = 'my-jhs-data.json'
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      setError('Your data could not be downloaded. Please sign in again and retry.')
    }
  }

  const remove = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE}/account/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ confirm, password: password || undefined }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(typeof body?.detail === 'string' ? body.detail : 'The account could not be deleted. Please try again.')
      }
      setDeleted(true)
      logout()
      // the page becomes much shorter, so bring the confirmation into view
      window.scrollTo({ top: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The account could not be deleted. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="rr">
      <header className="rr-hero">
        <span>Privacy</span>
        <h1>My account data</h1>
      </header>
      <div className="rr-body">
        {deleted ? (
          <div className="rr-card rr-card--center" role="status">
            <h2>Your account has been deleted</h2>
            <Link to="/">Go to the website</Link>
          </div>
        ) : !user ? (
          <div className="rr-card rr-card--center">
            <p>Please sign in to see this page.</p>
            <button type="button" className="rr-submit" onClick={() => openAuthModal()}>Log In</button>
          </div>
        ) : (
          <>
            <div className="rr-card">
              <h2>Download my data</h2>
              <p>A file with your account details and the forms linked to your account ({user.email}).</p>
              <button type="button" className="rr-submit" onClick={download}>Download</button>
            </div>
            <form className="rr-card" onSubmit={remove}>
              <h2>Delete my account</h2>
              <p><strong>Erased at once:</strong> your account, your sign-in and your download history.</p>
              <p>
                <strong>Kept:</strong> forms you have already sent (enquiries, applications, appointments, proposal requests)
                until the end of the retention period in section 3.2 of our <Link to="/privacy-policy">Privacy Policy</Link>,
                and the record of the consent you gave, as proof of it. To ask for these to be erased sooner, use the{' '}
                <Link to={RIGHTS_PATH}>rights request form</Link>.
              </p>
              {user.auth_provider === 'password' && (
                <label className="rr-field">
                  <span>Your password</span>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
                </label>
              )}
              <label className="rr-field">
                <span>Type DELETE to confirm. This cannot be undone.</span>
                <input value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="off" />
              </label>
              {error && <p className="rr-error" role="alert">{error}</p>}
              <button type="submit" className="rr-submit rr-submit--danger" disabled={busy || confirm.trim().toUpperCase() !== 'DELETE'}>
                {busy ? 'Deleting…' : 'Delete my account'}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  )
}
