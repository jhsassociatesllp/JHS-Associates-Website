/**
 * The one list of what the website stores in a visitor's browser. The cookie banner and the
 * table in section 7.2 of the Privacy Policy are both built from it, so a change here shows
 * in both. The wording is published legal text: change it only with Legal's approval.
 */

export interface CookieItem {
  name: string
  provider: string
  purpose: string
  duration: string
}

export interface CookieCategory {
  id: 'necessary' | 'performance' | 'functional' | 'marketing'
  /** The four columns of the Policy table. */
  category: string
  purpose: string
  cookies: CookieItem[]
  typicalDuration: string
  /** How the category is offered in the banner. Categories with nothing set are not offered. */
  banner?: { title: string; description: string }
}

const FIRST_PARTY = 'JHS & Associates LLP (first-party)'

export const BANNER_INTRO =
  'We use essential cookies to keep the website working. With your permission we also use a preference cookie to remember your language for 12 months.'

export const COOKIE_CATEGORIES: CookieCategory[] = [
  {
    id: 'necessary',
    category: 'Strictly Necessary',
    purpose: 'Required for the Website to function (navigation, security, load balancing); cannot be disabled',
    cookies: [
      { name: 'jhs_cookie_consent', provider: FIRST_PARTY, purpose: 'remembers Your cookie choice, using an anonymous ID', duration: '12 months' },
      { name: 'jhs_disclaimer_accepted', provider: FIRST_PARTY, purpose: 'remembered the earlier disclaimer acknowledgement; no longer set, but may still exist in the browsers of earlier visitors', duration: '12 months' },
      { name: 'Local storage: site_token, site_user', provider: FIRST_PARTY, purpose: 'keep a signed-in visitor logged in; the sign-in expires after 24 hours', duration: 'until sign-out' },
    ],
    typicalDuration: 'Up to 12 months; sign-in storage until sign-out',
    banner: { title: 'Strictly necessary', description: 'Remembers your cookie choice and the website notice, and keeps you signed in. Always on.' },
  },
  {
    id: 'performance',
    category: 'Performance / Analytics',
    purpose: 'Help Us understand how visitors use the Website, to improve content and navigation',
    cookies: [],
    typicalDuration: 'Not applicable',
  },
  {
    id: 'functional',
    category: 'Functional',
    purpose: 'Remember Your preferences (e.g., language, region) to enhance Your experience',
    cookies: [
      { name: 'jhs_lang (local storage)', provider: FIRST_PARTY, purpose: 'remembers Your language, only if You allow preference cookies', duration: 'until cleared' },
      { name: 'googtrans', provider: 'Google Translate', purpose: 'stores the language You choose, only if You change the language', duration: 'browser session (controlled by Google)' },
      { name: 'g_state', provider: 'Google Sign-In', purpose: "stores sign-in prompt state; set by Google's script on the Website", duration: 'duration set by Google' },
      { name: 'Google Maps', provider: 'Google', purpose: 'may set its own cookies from within embedded map frames; these belong to Google', duration: 'as set by Google' },
    ],
    typicalDuration: 'Browser session, or until cleared; Google-set cookies as set by Google',
    banner: { title: 'Preferences', description: 'Remembers the language you choose, so the site opens the way you left it.' },
  },
  {
    id: 'marketing',
    category: 'Targeting / Marketing',
    purpose: 'Used, where deployed, to measure the effectiveness of Our publications/outreach; deployed only with Your consent',
    cookies: [],
    typicalDuration: 'Not applicable',
  },
]

export const COOKIE_TABLE_HEADERS = ['Category', 'Purpose', 'Cookies (name – provider – purpose – duration)', 'Typical Duration']

export const cookieTableRows = (): string[][] =>
  COOKIE_CATEGORIES.map((c) => [
    c.category,
    c.purpose,
    c.cookies.length
      ? c.cookies.map((k) => [k.name, k.provider, k.purpose, k.duration].join(' – ')).join('\n')
      : 'None currently set by the Website.',
    c.typicalDuration,
  ])
