import { useCallback, useEffect, useState } from 'react'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

/** Legal's approved text of a notice in another language; absent until Legal supplies it. */
export interface NoticeTranslation {
  notice_version: string
  consent_version: string
  notice: { heading: string; text: string }[]
  items: Record<string, string>
}

export interface ConsentNotice {
  notice_version: string
  consent_version: string
  notice: { heading: string; text: string }[]
  items: { id: string; label: string; required: boolean }[]
  translations?: Record<string, NoticeTranslation>
  languages?: { code: string; label: string; available: boolean }[]
}

type Notices = Record<string, ConsentNotice>
interface Loaded { forms: Notices; availability: string }

let request: Promise<Loaded | null> | null = null
let chosenLanguage = 'en' // kept for the visit, so the next form opens in the language already chosen

/** Asked once per visit. null = the notices are switched off (or could not be read): the forms stay as they were. */
function loadNotices(): Promise<Loaded | null> {
  request ??= fetch(`${API_BASE}/consent-notices`)
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error())))
    .then((data) => (data.enabled ? ({ forms: data.forms as Notices, availability: String(data.availability_statement ?? '') }) : null))
    .catch(() => {
      request = null // try again with the next form
      return null
    })
  return request
}

/**
 * The consent state of one form.
 * @param legacyVersion the wording version of the single tick the form has today; null if it has none.
 */
export function useConsent(
  formId: string,
  legacyVersion: string | null,
  { active = true, legacyMessage = 'Please accept the Privacy Policy to continue' } = {},
) {
  const [base, setBase] = useState<ConsentNotice | null>(null)
  const [availability, setAvailability] = useState('')
  const [language, setLanguageState] = useState(chosenLanguage)
  const [checked, setChecked] = useState(false) // the single tick
  const [ticked, setTicked] = useState<string[]>([]) // the separate ticks under a notice

  useEffect(() => {
    if (!active) return
    let live = true
    loadNotices().then((loaded) => {
      if (!live) return
      setBase(loaded?.forms[formId] ?? null)
      setAvailability(loaded?.availability ?? '')
    })
    return () => { live = false }
  }, [formId, active])

  // The notice as shown: Legal's approved translation when there is one, otherwise the English notice
  // (with the availability sentence). Text is never translated by the browser or by a machine.
  const translation = language !== 'en' ? base?.translations?.[language] : undefined
  const notice: ConsentNotice | null = base && translation
    ? { ...base, notice_version: translation.notice_version, consent_version: translation.consent_version, notice: translation.notice,
        items: base.items.map((item) => ({ ...item, label: translation.items[item.id] ?? item.label })) }
    : base
  const unavailable = !!base && language !== 'en' && !translation
  const languages = base?.languages ?? []
  const setLanguage = (code: string) => { chosenLanguage = code; setLanguageState(code) }

  const missing = notice?.items.find((item) => item.required && !ticked.includes(item.id))
  const ok = notice ? !missing : legacyVersion === null || checked
  /** What to tell the visitor when a required tick is missing. */
  const problem = ok ? undefined : missing ? `Please tick: ${missing.label}` : legacyMessage

  /** The fields to send with the form. */
  const payload: Record<string, boolean | string | string[]> = notice
    ? { consent: ok, consent_version: notice.consent_version, notice_version: notice.notice_version, consent_items: ticked }
    : legacyVersion ? { consent: checked, consent_version: legacyVersion } : {}

  const appendTo = (form: FormData) => {
    Object.entries(payload).forEach(([key, value]) => {
      if (Array.isArray(value)) value.forEach((v) => form.append(key, v))
      else form.append(key, String(value))
    })
  }

  const tick = (id: string, on: boolean) => setTicked((list) => (on ? [...list.filter((x) => x !== id), id] : list.filter((x) => x !== id)))

  const reset = useCallback(() => {
    setChecked(false)
    setTicked([])
  }, [])

  return { notice, language, setLanguage, languages, availability, unavailable, legacyVersion, checked, setChecked, ticked, tick, ok, problem, payload, appendTo, reset }
}

export type Consent = ReturnType<typeof useConsent>
