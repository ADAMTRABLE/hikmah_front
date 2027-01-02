import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { useData } from './data'
import { useAudio } from './audio'

export const genres = ["Theology & Philosophy", "Seerah & Strategy", "Spirituality & Growth", "Family & Gender", "Community & Ummah Issues", "Lifestyle & General"]

interface Row { id: number; title: string; author_name: string; category: string; body?: string; description: string; created_at: string; view_count?: number; like_count?: number; url?: string | null }
interface Article { id: number; title: string; author: string; category: string; body: string; published_at: string; views: number; likes: number; file?: string | null }

const visitor = () => {
  let v = localStorage.getItem('visitor')
  if (!v) { v = crypto.randomUUID(); localStorage.setItem('visitor', v) }
  return v
}
const readingTime = (a: Article) => `${Math.max(1, Math.ceil(a.body.trim().split(/\s+/).length / 200))} min read`
const date = (a: Article) => new Date(a.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function useArticles() {
  const { data, state } = useData<Row>('/api/v1/library/resources/?type=article')
  const all: Article[] = data.map(r => ({ id: r.id, title: r.title, author: r.author_name, category: r.category, body: r.body || r.description, published_at: r.created_at, views: r.view_count ?? 0, likes: r.like_count ?? 0, file: r.url }))
  return { all, state }
}
function useMetrics() {
  const [counts, setCounts] = useState<Record<number, { views: number; likes: number }>>({})
  const [liked, setLiked] = useState<number[]>(() => JSON.parse(localStorage.getItem('liked') ?? '[]'))
  const interact = useCallback(async (id: number, action: 'view' | 'like') => {
    try {
      const { data: m } = await api.post(`/api/v1/library/resources/${id}/interact/`, { action, visitor: visitor() })
      setCounts(c => ({ ...c, [id]: { views: m.view_count, likes: m.like_count } }))
      if (action === 'like') setLiked(l => {
        const next = l.includes(id) ? l.filter(x => x !== id) : [...l, id]
        localStorage.setItem('liked', JSON.stringify(next)); return next
      })
    } catch { /* counts stay as they were */ }
  }, [])
  const score = (a: Article) => counts[a.id] ?? a
  const metrics = (a: Article) => <div className="article-metrics"><span className="metric-views">{score(a).views} views</span>
    <button type="button" className="metric-like" aria-pressed={liked.includes(a.id)} onClick={() => interact(a.id, 'like')}>{liked.includes(a.id) ? '♥' : '♡'} {score(a).likes}</button></div>
  return { score, metrics, interact }
}
const Banner = () => <section className="page-banner inkwell-page-banner"><div className="flowphotos" aria-hidden="true"><span /><span /><span /></div><div className="wrap"><div className="eyebrow">Our Collection</div><h1>Hikmah Inkwell</h1></div></section>
export default function Inkwell() {
  const { all, state } = useArticles()
  const { score, metrics } = useMetrics()
  const { button } = useAudio()
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('')
  const [sort, setSort] = useState('newest')
  const [limit, setLimit] = useState(9)
  const newest = (a: Article, b: Article) => b.published_at.localeCompare(a.published_at)
  const matches = all.filter(a => (!genre || a.category === genre) && [a.title, a.author, a.category, a.body].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
    .sort(sort === 'popular' ? (a, b) => score(b).views - score(a).views || newest(a, b)
      : sort === 'liked' ? (a, b) => score(b).likes - score(a).likes || newest(a, b)
      : sort === 'title' ? (a, b) => a.title.localeCompare(b.title) : newest)
  return <div className="pageview"><Banner /><section className="section inkwell-archive"><div className="wrap">
    <div className="inkwell-nav"><Link className="btn" to="/library/submit">Submit an Article</Link></div>
    <div className="sectionhead"><h2>Explore the collection</h2><p className="lede">Browse by genre, search for a subject, or sort published articles.</p></div>
    <div className="inkwell-filters"><div className="archive-filters" role="group" aria-label="Article genres">{['', ...genres].map(g =>
        <button key={g} type="button" className="archive-filter" aria-pressed={genre === g} onClick={() => { setGenre(g); setLimit(9) }}>{g || 'All Articles'}</button>)}</div>
      <div className="inkwell-search-row"><div className="library-tools"><label htmlFor="article-search">Search the Library</label><input id="article-search" type="search" placeholder="Search by title, author or category" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="archive-sort"><label htmlFor="archive-sort">Sort by</label><select id="archive-sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest first</option><option value="popular">Most viewed</option><option value="liked">Most liked</option><option value="title">Title A–Z</option></select></div></div></div>
    <p className="article-list-status" aria-live="polite">{matches.length ? `Showing ${Math.min(limit, matches.length)} of ${matches.length} articles` : ''}</p>
    <div className="library-grid inkwell-article-grid">{matches.slice(0, limit).map(a => <article className="article-card" key={a.id}>
      <span className="eyebrow">{a.category}</span><h3>{a.title}</h3><p className="article-byline">{a.author} · {readingTime(a)}</p><p className="article-date">{date(a)}</p>
      {metrics(a)}<div className="inkwell-card-actions">{button(a)}<Link className="btn secondary read-article" to={`/library/${a.id}`}>Read Article</Link></div></article>)}
      {!matches.length && <div className="empty-state">{state === 'loading' ? 'Loading…' : state === 'error' ? 'Could not load articles. Refresh the page.' : 'No published articles match this selection.'}</div>}</div>
    {matches.length > limit && <button type="button" className="btn secondary" onClick={() => setLimit(limit + 9)}>Show More Articles</button>}
  </div></section></div>
}

export function ArticlePage() {
  const id = Number(useParams().id)
  const { all, state } = useArticles()
  const { metrics, interact } = useMetrics()
  const { button } = useAudio()
  const [size, setSize] = useState(17)
  const a = all.find(x => x.id === id)
  const found = !!a
  useEffect(() => { if (found) interact(id, 'view') }, [found, id, interact])
  const step = (n: number) => setSize(s => Math.min(26, Math.max(14, s + n)))
  return <section className="inkwell-reading"><div className="wrap reader-page-wrap">
    <div className="reader-nav"><Link className="btn secondary" to="/library">← Back to Library</Link></div>
    {!a ? <p className="empty-state">{state === 'loading' ? 'Loading…' : 'This article is not available.'}</p> : <>
      <div className="reader-page-sticky"><div className="reader-page-heading"><div><div className="eyebrow">{a.category}</div><h1>{a.title}</h1><p className="article-byline">{a.author} · {date(a)} · {readingTime(a)}</p></div>
        <div className="reader-font-controls" role="group" aria-label="Article font size"><button type="button" aria-label="Decrease font size" onClick={() => step(-1)}>A−</button>
          <input type="range" min={14} max={26} value={size} aria-label="Reading font size" onChange={e => setSize(Number(e.target.value))} /><button type="button" aria-label="Increase font size" onClick={() => step(1)}>A+</button><output>{size} px</output></div></div></div>
      <div className="reader-page-meta">{metrics(a)}{button(a)}</div>
      <div className="article-text reader-page-text" style={{ fontSize: size }}>{a.body.split(/\n\s*\n/).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}{a.file && <p><a href={a.file} target="_blank" rel="noreferrer">Open attached file</a></p>}</div></>}
  </div></section>
}

export function SubmitArticle() {
  const { user } = useAuth()
  const [mine, setMine] = useState<{ id: number; title: string; status: string }[]>([])
  const [msg, setMsg] = useState('')
  const canSubmit = !!user?.is_subscribed
  const loadMine = useCallback(() => { if (user) api.get('/api/v1/library/submissions/mine/').then(r => setMine(r.data)).catch(() => {}) }, [user])
  useEffect(loadMine, [loadMine])
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget, v = new FormData(form)
    const file = v.get('file') as File, text = String(v.get('body')).trim()
    if (!text && !file.size) { setMsg('Provide article text, a file, or both.'); return }
    if (file.size > 5 * 1024 * 1024) { setMsg('The file must be 5 MB or smaller.'); return }
    const body = new FormData()
    body.set('resource_title', String(v.get('title'))); body.set('resource_category', String(v.get('category')))
    body.set('resource_description', text || 'See the attached file.'); body.set('resource_type', 'article')
    body.set('resource_author', `${user!.first_name} ${user!.last_name}`.trim() || user!.username); body.set('contact_email', user!.email)
    if (file.size) body.set('file', file)
    try { await api.post('/api/v1/library/submissions/', body, { headers: { 'Content-Type': 'multipart/form-data' } }); form.reset(); setMsg('Submitted for approval.'); loadMine() }
    catch { setMsg('Your article could not be submitted.') }
  }

  return <div className="pageview"><Banner /><section className="section"><div className="wrap inkwell-submission">
    <div className="reader-nav"><Link className="btn secondary" to="/library">← Back to Library</Link></div>
    <form className="form" id="article-form" onSubmit={submit}>
      <h3>Submit an Article</h3>
      <p className="formintro">Article submissions are available to Standard and Premium subscribers. <Link to="/account?mode=signup">Explore learning plans</Link> or <Link to="/account?mode=login">log in</Link> to submit and track your work.</p>
      <div className="fields">
        <div className="field"><label htmlFor="article-title">Article Title *</label><input id="article-title" name="title" maxLength={180} required /></div>
        <div className="field"><label htmlFor="article-category">Category *</label><select id="article-category" name="category" required defaultValue=""><option value="">Select a genre</option>{genres.map(g => <option key={g}>{g}</option>)}</select></div>
        <div className="field full"><label htmlFor="article-body">Article Text</label><textarea id="article-body" name="body" rows={10} maxLength={50000} placeholder="Write or paste your article here" /></div>
        <div className="field full"><label htmlFor="article-file">Upload Article (PDF, DOCX or TXT, max. 5 MB)</label><input id="article-file" name="file" type="file" accept=".pdf,.docx,.txt" /></div>
      </div>
      <label className="consent"><input type="checkbox" required /> I confirm that I have permission to submit this work for editorial review.</label>
      <p className="formhint">Provide article text, a file, or both. Your submission stays private until approved.</p>
      <p className="formstatus" role="status">{msg}</p>
      <button className="btn" type="submit" disabled={!canSubmit}>Submit for Approval →</button>
      {mine.length > 0 && <><h3>My Submissions</h3>{mine.map(m => <p key={m.id}>{m.title}: {m.status}</p>)}</>}
    </form>
  </div></section></div>
}
