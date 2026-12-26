import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import PageBanner from './PageBanner'
import { genres } from './Inkwell'

interface Item { id: number; title: string; author: string; genre: string; text: string; file: string | null; status: string; published: boolean; reviews: { member: string; comment: string }[]; waiting: string[]; mine: boolean; own: boolean }
const url = '/api/v1/inkwell/articles/'

export default function InkwellDesk() {
  const { user, isLoading } = useAuth()
  const member = !!(user as { is_inkwell?: boolean } | null)?.is_inkwell
  const [items, setItems] = useState<Item[]>([])
  const [msg, setMsg] = useState('')
  const load = () => api.get(url).then(r => setItems(r.data)).catch(() => setMsg('Could not load articles.'))
  useEffect(() => { if (member || user?.is_staff) load() }, [member, user])
  if (isLoading) return null
  if (!member && !user?.is_staff) return <Navigate to="/account" replace />

  const send = async (e: FormEvent<HTMLFormElement> | null, path: string, body?: object) => {
    e?.preventDefault()
    const form = e?.currentTarget
    try { await api.post(url + path, body ?? Object.fromEntries(new FormData(form))); form?.reset(); setMsg('Saved.'); load() }
    catch (err) { setMsg((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Could not save.') }
  }

  return <><PageBanner eyebrow="Hikmah Inkwell" title="Editorial Desk" />
    <section className="section"><div className="wrap portal-split">
      <div className="portal-column">
        <p role="status">{msg}</p>
        {!items.length && <div className="empty-state">No articles to review.</div>}
        {items.map(i => <article className="article-card" key={i.id}>
          <span className="eyebrow">{i.genre} · {i.published ? 'Published' : i.status}</span><h3>{i.title}</h3><p className="article-byline">{i.author}</p>
          <details><summary>Read article</summary>{i.text.split(/\n\s*\n/).map((t, n) => <p key={n}>{t}</p>)}{i.file && <a href={i.file} target="_blank" rel="noreferrer">Open attached file</a>}</details>
          {i.reviews.map(r => <p key={r.member}><strong>{r.member}:</strong> {r.comment}</p>)}
          {i.status === 'Pending' && <p className="formhint">{i.waiting.length ? `Waiting for: ${i.waiting.join(', ')}` : 'No reviewers have been assigned.'}</p>}
          {member && !i.own && i.status === 'Pending' && <form onSubmit={e => send(e, `${i.id}/comment/`)}>
            <div className="field"><label>{i.mine ? 'Update your comment' : 'Your comment'}</label><textarea name="comment" required /></div><button className="btn">Submit comment</button></form>}
          {user?.is_staff && !i.published && i.status !== 'Rejected' && <div className="actions">
            <button className="btn" type="button" disabled={i.status !== 'Reviewed'} onClick={() => send(null, `${i.id}/decide/`, { action: 'publish' })}>Publish</button>
            <button className="btn secondary" type="button" onClick={() => send(null, `${i.id}/decide/`, { action: 'reject' })}>Reject</button></div>}
        </article>)}
      </div>
      {member && <form className="form" onSubmit={e => send(e, '')}><h3>Write an Article</h3>
        <div className="field"><label htmlFor="t">Title</label><input id="t" name="title" maxLength={255} required /></div>
        <div className="field"><label htmlFor="g">Genre</label><select id="g" name="genre" required defaultValue=""><option value="" disabled>Select a genre</option>{genres.map(g => <option key={g}>{g}</option>)}</select></div>
        <div className="field"><label htmlFor="x">Article Text</label><textarea id="x" name="text" rows={12} required /></div>
        <button className="btn">Send for review</button></form>}
    </div></section></>
}
