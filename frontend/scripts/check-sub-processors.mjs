// Checks the shape of the public processor list (src/data/subProcessors.json).
// The rule: no processor appears without the contract reference Legal holds for it, and a list can be
// published (approved) only with a version and a last-updated date.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const file = fileURLToPath(new URL('../src/data/subProcessors.json', import.meta.url))
const content = JSON.parse(readFileSync(file, 'utf8'))
const problems = []
const text = (v) => typeof v === 'string' && v.trim() !== ''
const list = (v) => Array.isArray(v) && v.length > 0 && v.every(text)

if (typeof content.approved !== 'boolean') problems.push('"approved" must be true or false')
if (!text(content.version)) problems.push('"version" is missing')
if (!Array.isArray(content.processors)) problems.push('"processors" must be a list')
if (content.approved === true) {
  if (!text(content.last_updated)) problems.push('an approved list needs "last_updated"')
  if (/placeholder/i.test(content.version ?? '')) problems.push('an approved list needs a real "version", not the placeholder')
  if ((content.processors ?? []).length === 0) problems.push('an approved list has no processors')
}
const seen = new Set()
;(content.processors ?? []).forEach((p, i) => {
  const who = text(p.name) ? p.name : `entry ${i + 1}`
  if (!text(p.name)) problems.push(`${who}: name is missing`)
  if (!text(p.service)) problems.push(`${who}: service is missing`)
  if (!list(p.data_categories)) problems.push(`${who}: data_categories must be a list of words`)
  if (!list(p.countries)) problems.push(`${who}: countries must be a list of words`)
  if (!text(p.contract_reference)) problems.push(`${who}: no contract reference. A processor without one must not be listed`)
  if (seen.has(p.name)) problems.push(`${who}: listed twice`)
  seen.add(p.name)
})

if (problems.length) {
  console.error('Processor list problems:\n - ' + problems.join('\n - '))
  process.exit(1)
}
console.log(`Processor list OK: ${content.processors.length} processor(s), approved: ${content.approved}`)
