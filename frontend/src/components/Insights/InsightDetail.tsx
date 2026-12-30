import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Calendar, ChevronLeft, Download, FileText, User } from 'lucide-react'
import NotFound from '../../pages/NotFound'
import { useGatedDownload } from '../../hooks/useGatedDownload'
import { useSiteAuth } from '../../context/SiteAuthContext'
import { parseArticle } from '../../utils/articleText'
import './InsightDetail.css'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api'

const KINDS = {
  article: { api: 'articles', list: '/articles', tag: 'Article', noun: 'article', fromPdf: false, allLabel: 'All articles', backLabel: 'Back to Articles' },
  resource: { api: 'knowledge', list: '/resources', tag: 'Resource', noun: 'resource', fromPdf: false, allLabel: 'All resources', backLabel: 'Back to Resources' },
  whitepaper: { api: 'whitepapers', list: '/white-papers', tag: 'White Paper', noun: 'white paper', fromPdf: true, allLabel: 'All white papers', backLabel: 'Back to White Papers' },
  regulatory: { api: 'regulatory', list: '/regulatory', tag: 'Regulatory', noun: 'regulatory update', fromPdf: true, allLabel: 'All regulatory updates', backLabel: 'Back to Regulatory' },
  newsletter: { api: 'newsletters', list: '/newsletters', tag: 'Newsletter', noun: 'newsletter', fromPdf: true, allLabel: 'All newsletters', backLabel: 'Back to Newsletters' },
  regwatch: { api: 'reg-watch', list: '/reg-watch', tag: 'Reg-Watch', noun: 'update', fromPdf: true, allLabel: 'All Reg-Watch updates', backLabel: 'Back to Reg-Watch' },
}

interface Item {
  id: string
  title: string
  short_description: string
  content?: string   // white papers have none: their text comes out of the PDF
  author?: string
  image_id: string
  pdf_id: string
  publish_date?: string
  created_at?: string
  heading?: string        // newsletters call the title this
  summary?: string        // Reg-Watch fields
  regulator?: string
  reference?: string | null
  published_on?: string
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export default function InsightDetail({ kind }: { kind: keyof typeof KINDS }) {
  const { api, list, tag, noun, fromPdf, allLabel, backLabel } = KINDS[kind]
  const { id = '' } = useParams()
  // the result is kept with the id it belongs to, so a new address shows "loading" until its own answer arrives
  const [result, setResult] = useState<{ id: string; article?: Item; missing?: boolean } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [downloading, setDownloading] = useState(false)
  const { openFile } = useGatedDownload()
  const { token, openAuthModal } = useSiteAuth()
  // the PDF's text is only given to signed-in visitors, like the PDF itself
  const [pdfText, setPdfText] = useState<{ key: string; text?: string; signIn?: boolean } | null>(null)
  const validId = /^[a-f0-9]{24}$/i.test(id)

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [id])

  useEffect(() => {
    if (!validId) return
    let cancelled = false
    fetch(`${API_BASE}/${api}/${id}`, { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (res.status === 404) { if (!cancelled) setResult({ id, missing: true }); return }
        if (!res.ok) throw new Error(`Server returned ${res.status}`)
        const data = (await res.json()) as Item
        const article = { ...data, title: data.title ?? data.heading ?? '', short_description: data.short_description ?? data.summary ?? '' }
        if (!cancelled) setResult({ id, article })
      })
      .catch(() => { if (!cancelled) setResult({ id }) })
    return () => { cancelled = true }
  }, [api, id, validId, attempt])

  const textKey = `${id} ${token ?? ''}`
  useEffect(() => {
    if (!fromPdf || !validId || !token) return
    let cancelled = false
    fetch(`${API_BASE}/${api}/${id}/text`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) { if (!cancelled) setPdfText({ key: textKey, signIn: true }); return }
        if (!res.ok) throw new Error(`Server returned ${res.status}`)
        const { text } = (await res.json()) as { text: string }
        if (!cancelled) setPdfText({ key: textKey, text })
      })
      .catch(() => { if (!cancelled) setPdfText({ key: textKey }) })
    return () => { cancelled = true }
  }, [fromPdf, api, id, validId, token, textKey])

  const current = result?.id === id ? result : null
  const article = current?.article
  const reading = pdfText?.key === textKey ? pdfText : null
  const body = fromPdf ? reading?.text : article?.content
  const blocks = useMemo(() => (body ? parseArticle(body) : []), [body])
  const mustSignIn = fromPdf && (!token || reading?.signIn)

  if (!validId || current?.missing) return <NotFound />

  if (!article) {
    return (
      <div className="artd-page">
        <div className="artd-status" role="status">
          {current ? (
            <>
              <h2>Could not load this {noun}</h2>
              <p>Please check your connection and try again.</p>
              <button className="artd-btn artd-btn--solid" onClick={() => { setResult(null); setAttempt((n) => n + 1) }}>Retry</button>
              <Link to={list} className="artd-btn artd-btn--ghost">{allLabel}</Link>
            </>
          ) : (
            <p>Loading {noun}…</p>
          )}
        </div>
      </div>
    )
  }

  // articles and Reg-Watch carry their own date; the others are dated by when they were added
  const date = kind === 'article' ? article.publish_date
    : kind === 'regwatch' && article.published_on ? `${article.published_on.slice(0, 10)}T00:00:00`
    : article.created_at
  const image = article.image_id ? `${API_BASE}/${api}/image/${article.image_id}` : ''

  const openPdf = async (mode: 'view' | 'download') => {
    if (mode === 'download') setDownloading(true)
    try {
      await openFile(`${API_BASE}/${api}/pdf/${article.pdf_id}`, `${article.title.replace(/\s+/g, '-').toLowerCase()}.pdf`, mode)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not open the PDF. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="artd-page">
      <Helmet>
        <title>{`${article.title} | JHS & Associates LLP`}</title>
        <meta name="description" content={article.short_description} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.short_description} />
      </Helmet>

      <div className="artd-wrap">
        <Link to={list} className="artd-back">
          <ChevronLeft size={16} aria-hidden="true" /> {allLabel}
        </Link>

        <article className="artd-card">
          {image && (
            <figure className="artd-figure">
              {/* a soft copy fills the sides, so tall and wide pictures are both shown whole */}
              <div className="artd-figure__blur" style={{ backgroundImage: `url("${image}")` }} aria-hidden="true" />
              <img className="artd-figure__img" src={image} alt={article.title} />
            </figure>
          )}

          <div className="artd-inner">
            <header>
              <div className="artd-meta">
                <span className="artd-tag">{article.regulator || tag}</span>
                {article.author?.trim() && (
                  <span className="artd-meta__item"><User size={14} aria-hidden="true" /> {article.author.trim()}</span>
                )}
                {date && (
                  <span className="artd-meta__item"><Calendar size={14} aria-hidden="true" /> {formatDate(date)}</span>
                )}
              </div>
              {article.reference && <p className="artd-ref">Ref: {article.reference}</p>}
              <h1 className="artd-title">{article.title}</h1>
              {article.short_description && <p className="artd-summary">{article.short_description}</p>}
            </header>

            {mustSignIn && (
              <div className="artd-gate">
                <p>Sign in to read the full {noun}.</p>
                <button className="artd-btn artd-btn--solid" onClick={() => openAuthModal(`read this ${noun}`)}>Sign in</button>
              </div>
            )}
            {fromPdf && !mustSignIn && !blocks.length && (
              <p className="artd-note" role="status">
                {!reading ? `Loading the ${noun}…`
                  : reading.text === '' ? `This ${noun} is best read as a PDF. Use Show PDF below.`
                  : 'Could not load the text just now. Use Show PDF below.'}
              </p>
            )}

            <div className="artd-body">
              {blocks.map((block, i) => {
                switch (block.type) {
                  case 'heading':
                    return <h2 key={i}>{block.text}</h2>
                  case 'label':
                    return <h3 key={i}>{block.text}</h3>
                  case 'list':
                    return (
                      <ul key={i}>
                        {block.items.map((item, j) => (
                          <li key={j} className={item.marker ? 'artd-li--numbered' : ''}>
                            {item.marker && <span className="artd-li__marker">{item.marker}</span>}
                            {item.text}
                          </li>
                        ))}
                      </ul>
                    )
                  case 'table':
                    return (
                      <div key={i} className="artd-table">
                        <table>
                          <tbody>
                            {block.rows.map((row, r) => (
                              <tr key={r}>{row.map((cell, c) => <td key={c}>{cell}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )
                  default:
                    return <p key={i}>{block.text}</p>
                }
              })}
            </div>

            <footer className="artd-footer">
              <Link to={list} className="artd-btn artd-btn--ghost">
                <ChevronLeft size={16} aria-hidden="true" /> {backLabel}
              </Link>
              {article.pdf_id && (
                <div className="artd-footer__pdf">
                  {fromPdf && (
                    <button className="artd-btn artd-btn--ghost" onClick={() => openPdf('view')}>
                      <FileText size={16} aria-hidden="true" /> Show PDF
                    </button>
                  )}
                  <button className="artd-btn artd-btn--solid" onClick={() => openPdf('download')} disabled={downloading}>
                    <Download size={16} aria-hidden="true" /> {downloading ? 'Downloading…' : 'Download PDF'}
                  </button>
                </div>
              )}
            </footer>
          </div>
        </article>
      </div>
    </div>
  )
}
