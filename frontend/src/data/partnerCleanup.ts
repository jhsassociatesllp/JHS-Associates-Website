/**
 * Display rules for leadership records (the records themselves are edited in the admin panel).
 * Keeps the directory consistent: a fixed set of practice areas, no stray punctuation or typing
 * mistakes, and no "Connect" link that goes nowhere.
 */

export const PRACTICE_AREAS = [
  'Accounting & Outsourcing',
  'Advisory & Corporate Finance',
  'Audit & Assurance',
  'Compliance & Regulatory',
  'Cyber, IT & SOC Assurance',
  'Direct Tax',
  'ESG',
  'Indirect Tax & GST',
  'Insurance',
  'Internal Audit',
  'International Tax',
  'Risk & Governance',
] as const

type PracticeArea = (typeof PRACTICE_AREAS)[number]

/* Which words in a free-text specialisation belong to which practice area. */
const RULES: [PracticeArea, RegExp][] = [
  ['Internal Audit', /internal audit/],
  ['Audit & Assurance', /statutory|tax audit|audit specialist|(?<!it )(?<!soc )assurance(?!, tech)|^assurance/],
  ['Risk & Governance', /risk|governance|\bgrc\b|\bifc\b/],
  ['Direct Tax', /(?<!in)direct|income tax|(?<!us )(?<!indirect )tax(ation)?\b/],
  ['Indirect Tax & GST', /indirect|\bgst\b/],
  ['International Tax', /\bus tax|international tax/],
  ['Cyber, IT & SOC Assurance', /cyber|\btech\b|\bsoc\b|\bit (audit|assurance)/],
  ['Compliance & Regulatory', /compliance|regulatory/],
  ['Advisory & Corporate Finance', /corporate advisory|institutional advisory|financial strategy|corporate finance|consulting$|litigation & advisory/],
  ['Accounting & Outsourcing', /outsourcing|accounts/],
  ['Insurance', /insurance/],
  ['ESG', /\besg\b/],
]

/* Records whose stored tag does not match the person's own description. */
const AREA_OVERRIDES: Record<string, PracticeArea[]> = {
  'jagdish solanki': ['Audit & Assurance', 'Internal Audit'],
}

/** The practice areas for one person, from their specialisations. */
export function practiceAreas(name: string, specializations: string[]): string[] {
  const fixed = AREA_OVERRIDES[name.trim().toLowerCase()]
  if (fixed) return fixed
  const found = new Set<string>()
  specializations.forEach((raw) => {
    const text = raw.trim().toLowerCase()
    RULES.forEach(([area, rule]) => { if (rule.test(text)) found.add(area) })
  })
  return PRACTICE_AREAS.filter((area) => found.has(area))
}

/** Fixes known typing mistakes and a sentence that ends in a comma. */
export const cleanText = (text: string): string =>
  text.replace(/\bAccouting\b/g, 'Accounting').trim().replace(/[,;]$/, '.').replace(/^Expert(ise)? in\s+/i, 'Areas of work: ')

/** Only a real profile address counts; a bare "linkedin.com/" is treated as no link. */
export const profileLink = (url: string | null | undefined): string =>
  url && /linkedin\.com\/(in|company)\/[^/?#]+/i.test(url) ? url : ''
