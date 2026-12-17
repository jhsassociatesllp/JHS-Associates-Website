// Review rule: the website may not use a new outside address until someone has decided how it loads.
// If this check fails, add the host below under the right group (or remove the address), and keep
// anything that is not needed for security behind the visitor's own action.
// Run: npm run check:outside-services
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ALLOWED = {
  // Loaded only to protect a form from automated abuse.
  security: ['challenges.cloudflare.com'],
  // Loaded only after the visitor asks: opens log-in, picks a language, or presses "Show map".
  onVisitorAction: ['accounts.google.com', 'translate.google.com', 'maps.google.com', 'www.google.com'],
  // Ordinary links. Nothing is loaded from them unless the visitor follows the link.
  linkOnly: [
    'www.linkedin.com', 'linkedin.com', 'www.youtube.com', 'www.instagram.com', 'www.facebook.com',
    'mail.google.com', 'outlook.office.com',
  ],
  // This website itself, local development, the XML namespace used inside SVG drawings, and the
  // vocabulary name written inside search-engine data (never loaded).
  own: ['jhsassociates.in', 'localhost', 'www.w3.org', 'schema.org'],
}

const allowed = new Set(Object.values(ALLOWED).flat())
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const READ = new Set(['.ts', '.tsx', '.js', '.jsx', '.css', '.html'])

function* files(path) {
  if (statSync(path).isFile()) {
    if (READ.has(extname(path))) yield path
    return
  }
  for (const name of readdirSync(path)) yield* files(join(path, name))
}

const found = []
for (const start of ['index.html', 'src', 'public']) {
  for (const file of files(join(root, start))) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      for (const [, host] of line.matchAll(/(?:https?:|wss?:|["'(]\s*)\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+|localhost)/gi)) {
        if (!allowed.has(host.toLowerCase())) found.push(`${relative(root, file)}:${i + 1}  ${host}`)
      }
    })
  }
}

if (found.length) {
  console.error('Outside address(es) not yet reviewed:\n  ' + found.join('\n  '))
  process.exit(1)
}
console.log('No unreviewed outside addresses.')
