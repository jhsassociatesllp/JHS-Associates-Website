// Runs after `vite build`. Writes one HTML file per page with that page's own title, description,
// canonical address, social tags and structured data, so they are readable without running scripts.
// Also writes app.html (used for addresses that have no file of their own) and sitemap.xml.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = new URL('../dist/', import.meta.url)

const vite = await createServer({ root, appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false } })
const load = (path) => vite.ssrLoadModule(path)
const [seo, firm, offices, faq] = await Promise.all([
  load('/src/data/seoMeta.ts'),
  load('/src/data/firm.ts'),
  load('/src/data/offices.ts'),
  load('/src/data/faq.ts'),
])
await vite.close()

const { SEO_META, SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } = seo

/* Pages for signed-in or emailed visitors: they get their own tags but stay out of search results. */
const PRIVATE = new Set(['/unsubscribe', '/my-account', '/rights-and-grievance', '/sub-processors', '/referee-notice'])
const ARTICLES = [
  '/articles/boardrooms-in-transition', '/resources/data-governance-rule-6',
  '/technology/investment-opportunities-india', '/sustainability/green-transition', '/digital/digital-twins',
  '/regulatory/sebi-draft-circular', '/regulatory/rbi-cooling-off-period',
]

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
const urlOf = (path) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`)

/* ── Structured data ─────────────────────────────────────── */
const FIRM_ID = `${SITE_URL}/#firm`
const head = offices.officeById('andheri')
const postal = (o) => ({
  '@type': 'PostalAddress',
  streetAddress: o.address,
  addressLocality: o.city,
  addressRegion: o.state,
  postalCode: o.postalCode,
  addressCountry: 'IN',
})

const organisation = {
  '@context': 'https://schema.org',
  '@type': 'AccountingService',
  '@id': FIRM_ID,
  name: firm.FIRM_NAME,
  url: `${SITE_URL}/`,
  logo: DEFAULT_OG_IMAGE,
  image: DEFAULT_OG_IMAGE,
  foundingDate: String(firm.FIRM_ESTABLISHED),
  email: firm.CONTACT_EMAIL,
  telephone: firm.CONTACT_PHONE,
  address: postal(head),
  identifier: { '@type': 'PropertyValue', name: 'ICAI Firm Registration Number', value: firm.FIRM_FRN },
  // personal-profile addresses are not listed as the firm's own
  sameAs: Object.values(firm.SOCIAL_LINKS).filter((link) => !link.includes('linkedin.com/in/')),
}

const officeData = (o) => ({
  '@context': 'https://schema.org',
  '@type': 'AccountingService',
  '@id': `${SITE_URL}${o.path}#${o.id}`,
  name: `${firm.FIRM_NAME} – ${o.name}`,
  url: `${SITE_URL}${o.path}`,
  image: DEFAULT_OG_IMAGE,
  parentOrganization: { '@id': FIRM_ID },
  address: postal(o),
  email: o.email,
  telephone: firm.CONTACT_PHONE,
  ...(o.lat ? { geo: { '@type': 'GeoCoordinates', latitude: o.lat, longitude: o.lng } } : {}),
})

const faqData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.FAQS.flatMap((category) => category.items).map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
}

const structuredData = (path, meta) => {
  const list = [organisation]
  if (path === '/') list.push(faqData)
  if (path === '/contact' || path === '/about/our-offices') list.push(...offices.OFFICE_LIST.map(officeData))
  else list.push(...offices.OFFICE_LIST.filter((o) => o.path === path).map(officeData))
  if (ARTICLES.includes(path) || path.startsWith('/case-studies/')) {
    list.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.title.split(' | ')[0],
      description: meta.description,
      mainEntityOfPage: urlOf(path),
      author: { '@id': FIRM_ID },
      publisher: { '@id': FIRM_ID },
      image: DEFAULT_OG_IMAGE,
    })
  }
  return list
}

/* ── HTML ────────────────────────────────────────────────── */
const built = readFileSync(new URL('index.html', dist), 'utf8')
// drop the hand-written tags of index.html; each page gets its own set
const template = built.replace(/^[ \t]*<(title|meta|link)\b[^>]*data-static[^>]*>(?:[^<\n]*<\/title>)?[ \t]*\r?\n/gm, '')
if (!template.includes('<div id="root"></div>') || template.includes('data-static')) {
  throw new Error('prerender-seo: dist/index.html is not in the expected shape')
}

const headTags = (path, meta) => {
  const url = urlOf(path)
  const image = meta.image ?? DEFAULT_OG_IMAGE
  const tag = (attrs) => `<meta data-static ${attrs} />`
  return [
    `<title data-static>${escape(meta.title)}</title>`,
    tag(`name="description" content="${escape(meta.description)}"`),
    `<link data-static rel="canonical" href="${url}" />`,
    `<link data-static rel="alternate" hreflang="en" href="${url}" />`,
    `<link data-static rel="alternate" hreflang="x-default" href="${url}" />`,
    tag('property="og:type" content="website"'),
    tag(`property="og:site_name" content="${SITE_NAME}"`),
    tag(`property="og:title" content="${escape(meta.title)}"`),
    tag(`property="og:description" content="${escape(meta.description)}"`),
    tag(`property="og:url" content="${url}"`),
    tag(`property="og:image" content="${image}"`),
    tag('name="twitter:card" content="summary_large_image"'),
    tag(`name="twitter:title" content="${escape(meta.title)}"`),
    tag(`name="twitter:description" content="${escape(meta.description)}"`),
    tag(`name="twitter:image" content="${image}"`),
    ...(PRIVATE.has(path) ? ['<meta name="robots" content="noindex" />'] : []),
  ]
}

/* Shown until the app has started (and to readers that do not run scripts). The app replaces it. */
const SHELL_STYLE = `<style>
.boot{font-family:system-ui,sans-serif;color:#14283f;max-width:760px;margin:0 auto;padding:40px 20px;min-height:100vh}
.boot__firm{font-weight:700;color:#d62049;letter-spacing:.04em}
.boot h1{font-size:28px;line-height:1.25;margin:28px 0 12px}
.boot p{line-height:1.7;color:#44536b}
.boot nav{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:28px}
.boot nav a{color:#1d4ed8}
.boot__bar{height:14px;border-radius:8px;background:#e8edf5;margin-top:16px;animation:boot 1.2s ease-in-out infinite alternate}
@keyframes boot{to{opacity:.45}}
@media (prefers-reduced-motion:reduce){.boot__bar{animation:none}}
</style>`

const LINKS = [
  ['/', 'Home'], ['/resources', 'Insights'], ['/services/assurance', 'Audit & Assurance'], ['/services/taxation', 'Taxation'],
  ['/services/consulting', 'Consulting'], ['/about/our-story', 'About JHS'], ['/about/leadership', 'Leadership'],
  ['/about/our-offices', 'Our Offices'], ['/about/careers', 'Careers'], ['/contact', 'Contact'],
]

const shell = (path, meta) => {
  const heading = path === '/' ? `${firm.FIRM_NAME}, ${firm.FIRM_DESIGNATION}` : meta.title.split(' | ')[0]
  const listed = path === '/about/our-offices' || path === '/contact'
    ? offices.OFFICE_LIST
    : offices.OFFICE_LIST.filter((o) => o.path === path)
  const addresses = listed
    .map((o) => `<p><a href="${o.path}">${escape(o.name)}</a>: ${escape(o.address)}. ${escape(o.email)}</p>`)
    .join('')
  const facts = path === '/'
    ? `<p>${firm.FIRM_FACTS.years} years of practice · ${firm.FIRM_FACTS.clients} clients · ${firm.FIRM_FACTS.offices} offices · ${firm.FIRM_FACTS.team} team members</p>`
    : ''
  return `<div class="boot">
<div class="boot__firm">${escape(firm.FIRM_NAME)} · ${escape(firm.FIRM_DESIGNATION)}</div>
<h1>${escape(heading)}</h1>
<p>${escape(meta.description)}</p>
${facts}${addresses}<nav>${LINKS.map(([to, label]) => `<a href="${to}">${escape(label)}</a>`).join('')}</nav>
<div class="boot__bar" style="width:92%" aria-hidden="true"></div>
<div class="boot__bar" style="width:74%" aria-hidden="true"></div>
</div>`
}

// function replacements, so "$" in page text is never read as a replacement pattern
const page = (headHtml, bodyHtml) =>
  template
    .replace('</head>', () => `  ${headHtml.join('\n  ')}\n  ${SHELL_STYLE}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${bodyHtml}</div>`)

let written = 0
for (const [path, meta] of Object.entries(SEO_META)) {
  const html = page([...headTags(path, meta), ...structuredData(path, meta).map(jsonLd)], shell(path, meta))
  const dir = path === '/' ? dist : new URL(`.${path}/`, dist)
  mkdirSync(dir, { recursive: true })
  writeFileSync(new URL('index.html', dir), html)
  written += 1
}

// for real addresses that have no file (a single event, say): no canonical pointing at the home page
writeFileSync(
  new URL('app.html', dist),
  page([`<title data-static>${escape(seo.DEFAULT_META.title)}</title>`,
    `<meta data-static name="description" content="${escape(seo.DEFAULT_META.description)}" />`], ''),
)

const today = new Date().toISOString().slice(0, 10)
const listed = Object.keys(SEO_META).filter((path) => !PRIVATE.has(path))
writeFileSync(
  new URL('sitemap.xml', dist),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((path) => `  <url><loc>${urlOf(path)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`,
)

console.log(`prerender-seo: ${written} pages, ${listed.length} sitemap addresses`)
