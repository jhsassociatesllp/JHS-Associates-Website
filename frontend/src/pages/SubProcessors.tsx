import LegalPage from '../components/legal/LegalPage'
import type { LegalBlock } from '../components/legal/LegalPage'
import content from '../data/subProcessors.json'

interface Processor {
  name: string
  service: string
  data_categories: string[]
  countries: string[]
  contract_reference: string // for Legal's file only; never shown on the page
}

const processors = content.processors as Processor[]
const published = content.approved && processors.length > 0

const blocks: LegalBlock[] = published
  ? [
      { type: 'p', text: 'These are the companies that process personal data on behalf of JHS & Associates LLP, what they do for us, the kinds of personal data involved, and where the data is stored or processed.' },
      {
        type: 'table',
        headers: ['Processor', 'Service it provides', 'Personal data it processes', 'Country or countries'],
        rows: processors.map((p) => [p.name, p.service, p.data_categories.join('\n'), p.countries.join('\n')]),
      },
      { type: 'p', text: `List version: ${content.version}.` },
    ]
  : [
      { type: 'p', text: '[Placeholder – Legal to supply] The list of processors has not been approved for publication yet.' },
    ]

/** The public list of processors. Its content lives in src/data/subProcessors.json and comes from Legal only. */
export default function SubProcessors() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Our Processors"
      lastUpdated={published && content.last_updated ? content.last_updated : undefined}
      blocks={blocks}
    />
  )
}
