import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { useData } from './data'
import samples from './articles.json'

export const genres = ["Theology & Philosophy", "Seerah & Strategy", "Spirituality & Growth", "Family & Gender", "Community & Ummah Issues", "Lifestyle & General"]

interface Row { id: number; title: string; author_name: string; category: string; body?: string; description: string; created_at: string; view_count?: number; like_count?: number }
interface Article { id: number; title: string; author: string; category: string; body: string; published_at: string; views: number; likes: number }

const visitor = () => {
  let v = localStorage.getItem('visitor')
  if (!v) { v = crypto.randomUUID(); localStorage.setItem('visitor', v) }
  return v
}
const readingTime = (a: Article) => `${Math.max(1, Math.ceil(a.body.trim().split(/\s+/).length / 200))} min read`
const date = (a: Article) => new Date(a.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Inkwell() {
  const { user } = useAuth()
  const { data, state } = useData<Row>('/api/v1/library/resources/?type=article')
  const [q, setQ] = useState('')
  const [genre, setGenre] = useState('')
  const [sort, setSort] = useState('newest')
  const [limit, setLimit] = useState(9)
  const [open, setOpen] = useState<Article | null>(null)
  const [counts, setCounts] = useState<Record<number, { views: number; likes: number }>>({})
  const [liked, setLiked] = useState<number[]>(() => JSON.parse(localStorage.getItem('liked') ?? '[]'))
  const [mine, setMine] = useState<{ id: number; title: string; status: string }[]>([])
  const [msg, setMsg] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const canSubmit = !!user?.is_subscribed
  const loadMine = () => { if (user) api.get('/api/v1/library/submissions/mine/').then(r => setMine(r.data)).catch(() => {}) }
  useEffect(loadMine, [user])
  useEffect(() => { if (open) dialog.current?.showModal() }, [open])

  // The articles typed into index.html are shown until records exist
  const all: Article[] = data.length
    ? data.map(r => ({ id: r.id, title: r.title, author: r.author_name, category: r.category, body: r.body || r.description, published_at: r.created_at, views: r.view_count ?? 0, likes: r.like_count ?? 0 }))
    : state === 'loading' ? [] : samples.map(s => ({ ...s, views: 0, likes: 0 }))
  const score = (a: Article) => counts[a.id] ?? a
  const newest = (a: Article, b: Article) => b.published_at.localeCompare(a.published_at)
  const matches = all.filter(a => (!genre || a.category === genre) && [a.title, a.author, a.category, a.body].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
    .sort(sort === 'popular' ? (a, b) => score(b).views - score(a).views || newest(a, b)
      : sort === 'liked' ? (a, b) => score(b).likes - score(a).likes || newest(a, b)
      : sort === 'title' ? (a, b) => a.title.localeCompare(b.title) : newest)

  const interact = async (a: Article, action: 'view' | 'like') => {
    if (a.id < 0) return
    try {
      const { data: m } = await api.post(`/api/v1/library/resources/${a.id}/interact/`, { action, visitor: visitor() })
      setCounts(c => ({ ...c, [a.id]: { views: m.view_count, likes: m.like_count } }))
      if (action === 'like') setLiked(l => {
        const next = l.includes(a.id) ? l.filter(x => x !== a.id) : [...l, a.id]
        localStorage.setItem('liked', JSON.stringify(next)); return next
      })
    } catch { setMsg('That could not be saved.') }
  }
  const metrics = (a: Article) => <div className="article-metrics"><span className="metric-views">{score(a).views} views</span>
    <button type="button" className="metric-like" aria-pressed={liked.includes(a.id)} onClick={() => interact(a, 'like')}>{liked.includes(a.id) ? '♥' : '♡'} {score(a).likes}</button></div>
  const card = (a: Article, latest = false) => <article className={`article-card ${latest ? 'latest-card' : ''}`} key={a.id}>
    <span className="eyebrow">{a.category}</span><h3>{a.title}</h3><p className="article-byline">{a.author} · {readingTime(a)}</p><p className="article-date">{date(a)}</p>
    {metrics(a)}<button type="button" className="btn secondary read-article" onClick={() => { setOpen(a); interact(a, 'view') }}>Read Article →</button></article>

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

  return <section className="section"><div className="wrap portal-split">
    <div className="portal-column">
      <div className="sectionhead"><div><div className="eyebrow">Read &amp; Reflect</div><h2>Hikmah Inkwell</h2></div></div>
      <p className="lede portal-intro">Read articles published after editorial review. Explore reflections, Islamic scholarship and contemporary Muslim life.</p>
      <div className="library-tools"><label htmlFor="article-search">Search the Library</label><input id="article-search" type="search" placeholder="Search by title, author or category" value={q} onChange={e => setQ(e.target.value)} /></div>
      {!data.length && state !== 'loading' && <p className="sample-note">Preview collection from Hikmah Inkwell. Engagement counts start at zero.</p>}
      {!q && all.length > 0 && <div className="latest-section"><h3 className="top-articles-heading">Latest Article</h3>{card([...all].sort(newest)[0], true)}</div>}
      <section className="archive-section">
        <div className="archive-head"><div className="eyebrow">Explore by genre</div><h3>All Articles</h3><p>Browse the complete published collection by topic.</p></div>
        <div className="archive-filters" role="group" aria-label="Article genres">{['', ...genres].map(g =>
          <button key={g} type="button" className="archive-filter" aria-pressed={genre === g} onClick={() => { setGenre(g); setLimit(9) }}>{g || 'All Articles'} ({g ? all.filter(a => a.category === g).length : all.length})</button>)}</div>
        <div className="archive-sort"><label htmlFor="archive-sort">Sort by</label><select id="archive-sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest first</option><option value="popular">Most viewed</option><option value="liked">Most liked</option><option value="title">Title A–Z</option></select></div>
        <p className="article-list-status">{matches.length ? `Showing ${Math.min(limit, matches.length)} of ${matches.length} articles` : ''}</p>
        <div className="library-grid">{matches.slice(0, limit).map(a => card(a))}{!matches.length && <div className="empty-state">{state === 'loading' ? 'Loading…' : 'No published articles match this selection.'}</div>}</div>
        {matches.length > limit && <button type="button" className="btn secondary" onClick={() => setLimit(limit + 9)}>Show More Articles</button>}
      </section>
    </div>
    <form className="form" id="article-form" onSubmit={submit}>
      <h3>Submit an Article</h3>
      <p className="formintro">Article submissions are available to Learner and Advanced Learner subscribers. <Link to="/account?mode=signup">Explore learning plans</Link> or <Link to="/account?mode=login">log in</Link> to submit and track your work.</p>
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
    <dialog ref={dialog} className="article-reader" onClose={() => setOpen(null)}>{open && <>
      <div className="reader-head"><div><div className="eyebrow">{open.category}</div><h2>{open.title}</h2><p className="article-byline">{open.author} · {date(open)} · {readingTime(open)}</p>{metrics(open)}</div>
        <button type="button" className="lecture-player-close" aria-label="Close article" onClick={() => dialog.current?.close()}>×</button></div>
      <div className="article-text">{open.body.split(/\n\s*\n/).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}</div>
      <button type="button" className="btn secondary reader-close" onClick={() => dialog.current?.close()}>Back to Library</button></>}
    </dialog>
  </div></section>
}
