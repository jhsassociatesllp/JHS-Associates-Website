/* Article text is typed in the admin panel as plain lines. This works out how each line should be shown
   (heading, label, list, table, paragraph). It only chooses the layout: the words are never changed. */

export type Block =
  | { type: 'heading' | 'label' | 'p'; text: string }
  | { type: 'list'; items: { marker: string | null; text: string }[] }
  | { type: 'table'; rows: string[][] }

// bullets (no marker shown, a dot is drawn) and numbering such as 1.  a)  iv.  II.  (kept exactly as typed)
const BULLET = /^(?:[•●▪◦➢✓✔]\s*|[–—*·o-]\s+)(.*)$/
const NUMBER = /^(\(?(?:\d{1,2}|[a-z]|[ivx]{1,5}|[IVX]{1,5}|[A-H])[.)])\s+(.*)$/

const isTableRow = (line: string) => (line.match(/\t+/g)?.length ?? 0) >= 2
const isItem = (line: string) => BULLET.test(line) || NUMBER.test(line)
const clean = (line: string) => line.replace(/\t+/g, ' ')

export function parseArticle(content: string): Block[] {
  const lines = content.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').split('\n').map((l) => l.trim())
  const blocks: Block[] = []
  const nextFilled = (from: number) => {
    let j = from
    while (j < lines.length && !lines[j]) j++
    return j
  }
  // a line that was broken in the middle of a sentence carries on below
  const continues = (text: string, next: string | undefined) =>
    !!next && !isItem(next) && !isTableRow(next) && (/^[a-z]/.test(next) || text.endsWith(','))

  const looksLikeHeading = (text: string, i: number) => {
    if (i > 0 && lines[i - 1]) return false // headings stand on their own
    if (text.length > 90 || /[.,;!:]$/.test(text)) return false
    if (/\b(and|or|the|of|to|for|with|in|a|an)$/i.test(text)) return false
    if (/^(read more|contributed|author|written|compiled|source|regards|thank)/i.test(text)) return false
    const after = lines[nextFilled(i + 1)]
    // and real text (or a list) has to follow
    return !!after && (after.length > 90 || isItem(after) || isTableRow(after))
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line) { i++; continue }

    if (isTableRow(line)) {
      const rows: string[][] = []
      while (i < lines.length && lines[i] && isTableRow(lines[i])) {
        rows.push(lines[i].split(/\t+/))
        i = lines[nextFilled(i + 1)] && isTableRow(lines[nextFilled(i + 1)]) ? nextFilled(i + 1) : i + 1
      }
      if (rows.length > 1) blocks.push({ type: 'table', rows })
      else blocks.push({ type: 'p', text: rows[0].join(' ') })
      continue
    }

    if (isItem(line)) {
      // "1. Introduction" alone above a paragraph is a numbered heading, not a one-line list
      const after = lines[nextFilled(i + 1)]
      if (NUMBER.test(line) && (i === 0 || !lines[i - 1]) && line.length <= 80 && !/[.,;:]$/.test(line)
          && after && !isItem(after) && after.length > 120) {
        blocks.push({ type: 'heading', text: clean(line) })
        i++
        continue
      }
      const items: { marker: string | null; text: string }[] = []
      while (i < lines.length && lines[i] && isItem(lines[i])) {
        const numbered = lines[i].match(NUMBER)
        const item = numbered
          ? { marker: numbered[1], text: clean(numbered[2]) }
          : { marker: null, text: clean(lines[i].match(BULLET)![1]) }
        i++
        while (continues(item.text, lines[i])) item.text += ` ${clean(lines[i++])}`
        items.push(item)
        if (!lines[i] && isItem(lines[nextFilled(i)] ?? '')) i = nextFilled(i) // blank lines between points
      }
      blocks.push({ type: 'list', items })
      continue
    }

    const start = i
    let text = clean(line)
    i++
    while (continues(text, lines[i])) text += ` ${clean(lines[i++])}`
    if (/:$/.test(text) && text.length <= 80) blocks.push({ type: 'label', text })
    else if (/^[A-Z0-9“"‘'(]/.test(text) && looksLikeHeading(text, start)) blocks.push({ type: 'heading', text })
    else blocks.push({ type: 'p', text })
  }
  return blocks
}
