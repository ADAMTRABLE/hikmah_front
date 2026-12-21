import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from './data'

interface A { id: number; title: string; description: string; author_name: string; url: string | null; is_locked: boolean; created_at: string }
export default function Inkwell() {
  const { data, state } = useData<A>('/api/v1/library/resources/?type=article')
  const [q, setQ] = useState('')
  const list = data.filter(a => `${a.title} ${a.author_name} ${a.description}`.toLowerCase().includes(q.toLowerCase()))
  return <section className="section"><div className="wrap">
    <div className="field"><label htmlFor="q">Search articles</label><input id="q" value={q} onChange={e => setQ(e.target.value)} /></div>
    {!list.length && <div className="empty-state">{state === 'loading' ? 'Loading…' : state === 'error' ? 'Could not load articles.' : 'No articles found.'}</div>}
    <div className="series-grid">{list.map(a => <article className="article-card" key={a.id}>
      <h3>{a.title}</h3><p className="article-byline">{a.author_name}, {new Date(a.created_at).toLocaleDateString('en-GB')}</p><p>{a.description}</p>
      {a.is_locked || !a.url ? <Link to="/subscribe">Subscribe to read</Link> : <a href={a.url} target="_blank" rel="noreferrer">Read article</a>}
    </article>)}</div>
  </div></section>
}
