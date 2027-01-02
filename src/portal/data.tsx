import team from './team.json'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

const cache = new Map<string, unknown[]>()
export function useData<T>(url: string) {
  // Keyed by sign-in so one person never sees another's results
  const key = `${localStorage.getItem('access_token') ?? ''}|${url}`
  const saved = cache.get(key) as T[] | undefined
  const [data, setData] = useState<T[]>(saved ?? [])
  const [state, setState] = useState<'loading' | 'ok' | 'error'>(saved ? 'ok' : 'loading')
  useEffect(() => {
    api.get(url).then(r => { const list = r.data.results ?? r.data; cache.set(key, list); setData(list); setState('ok') })
      .catch(() => { if (!cache.has(key)) setState('error') })
  }, [url, key])
  return { data, state }
}
const Note = ({ state, empty }: { state: string; empty: string }) =>
  <div className="empty-state">{state === 'loading' ? 'Loading…' : state === 'error' ? 'Could not load this. Refresh the page.' : empty}</div>

interface Ev { id: number; title: string; event_date: string; location: string; description: string; registration_url: string; start_time?: string | null; sheikh_name?: string | null }
function Card({ e }: { e: Ev }) {
  const d = new Date(e.event_date + 'T12:00:00')
  return <article className="event-card">
    <div className="event-date"><strong>{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</strong><span>{d.getFullYear()}</span></div>
    <div className="event-info"><div className="eyebrow">Scheduled</div><h3>{e.title}</h3>{(e.start_time || e.location) && <p>{[e.start_time?.slice(0, 5), e.location].filter(Boolean).join(' · ')}</p>}{e.sheikh_name && <p>{e.sheikh_name}</p>}{e.description && <p>{e.description}</p>}
      {e.registration_url && <a href={e.registration_url} target="_blank" rel="noreferrer">Register</a>}</div>
  </article>
}
function Loop({ items, double, empty }: { items: Ev[]; double?: boolean; empty: React.ReactNode }) {
  if (!items.length) return <>{empty}</>
  const count = Math.ceil(8 / items.length) * items.length
  return <>{(double ? [0, 1] : [0]).map(row => {
    const list = row ? [...items.slice(1), items[0]] : items
    const group = (copy: boolean) => <div className={`event-loop-group ${copy ? 'loop-copy' : ''}`} aria-hidden={copy || undefined}>
      {Array.from({ length: count }, (_, i) => <div key={i} className={i >= list.length ? 'loop-extra' : ''} style={{ display: 'contents' }}><Card e={list[i % list.length]} /></div>)}</div>
    return <div key={row} aria-hidden={row === 1 || undefined} className={`event-loop ${double ? 'event-loop-compact' : ''} ${double && !row ? 'reverse-loop' : ''} ${row ? 'secondary-loop' : ''}`}>
      <div className="event-loop-track">{group(false)}{group(true)}</div></div>
  })}</>
}
export function EventList({ limit, when }: { limit?: number; when?: 'upcoming' | 'past' }) {
  const { data, state } = useData<Ev>('/api/v1/events/')
  const today = new Date().toLocaleDateString('en-CA')
  const sorted = [...data].sort((a, b) => a.event_date.localeCompare(b.event_date))
  const upcoming = sorted.filter(e => e.event_date >= today)
  const none = <Note state={state} empty="No upcoming events have been announced." />
  if (when === 'upcoming') return <Loop items={upcoming} empty={none} />
  if (when === 'past') return <Loop items={sorted.filter(e => e.event_date < today).reverse()} double empty={<Note state={state} empty="No past events have been listed." />} />
  if (limit) return <Loop items={upcoming} empty={none} />
  return <>{([['Upcoming Events', upcoming, none], ['Past Events', sorted.filter(e => e.event_date < today).reverse(), <Note state={state} empty="No past events have been listed." />]] as const).map(([title, items, empty]) =>
    <div className="event-section" key={title}><h3 className="event-group-title">{title}</h3><Loop items={items} double empty={empty} /></div>)}</>
}
export interface Sheikh { id: number; name: string; title: string; bio: string; portrait?: string | null; interests?: string; group?: string; position?: number; is_active?: boolean }
const initials = (n: string) => n.split(' ').map(x => x[0]).slice(0, 2).join('')

// The people typed into index.html are shown until the admin records exist
export function useTeam() {
  const { data, state } = useData<Sheikh>('/api/v1/events/sheikhs/')
  const list = data.length ? [...data].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)) : state === 'loading' ? [] : (team as Sheikh[])
  const active = list.filter(s => s.is_active !== false)
  return { instructors: active.filter(s => s.group !== 'management'), management: active.filter(s => s.group === 'management') }
}
function Profile({ s, management }: { s: Sheikh; management?: boolean }) {
  return <article className={`teamcard ${management ? 'management-card' : ''}`}>
    <div className="teamphoto">{s.portrait ? <img src={mediaUrl(s.portrait)} alt="" /> : <span className="initials">{initials(s.name)}</span>}</div>
    <div><h3>{s.name}</h3><p className="role">{s.title}</p>
      {!management && <div className="team-actions"><Link className="btn secondary" to={`/instructor?id=${s.id}`}>Biography</Link><Link className="btn secondary" to={`/speaker-invite?instructor=${s.id}`}>Invite for an Event</Link></div>}</div>
  </article>
}
const mediaUrl = (u: string) => u.startsWith('/media') ? `${api.defaults.baseURL ?? ''}${u}` : u
export function TeamList() { return <>{useTeam().instructors.map(s => <Profile key={s.id} s={s} />)}</> }
export function ManagementList() { return <>{useTeam().management.map(s => <Profile key={s.id} s={s} management />)}</> }
export function Biography() {
  const id = Number(useSearchParams()[0].get('id'))
  const { instructors } = useTeam()
  const s = instructors.find(x => x.id === id) ?? instructors[0]
  if (!s) return <div className="wrap empty-state">Loading…</div>
  const paragraphs = s.bio.split(/\n\s*\n/).filter(Boolean)
  const tags = (s.interests ?? '').split(',').map(x => x.trim()).filter(Boolean)
  return <div className="wrap instructorgrid">
    <div className="instructorart">{s.portrait ? <img src={mediaUrl(s.portrait)} alt={`Portrait of ${s.name}`} /> : <span className="initials">{initials(s.name)}</span>}</div>
    <div><div className="eyebrow">Academic leadership</div><h2>{s.name}</h2><div className="role">{s.title} · Hikmah Academy</div>
      {paragraphs.length ? paragraphs.map((x, i) => <p key={i}>{x}</p>) : <p>Biography to be added.</p>}
      {tags.length > 0 && <><h3>Teaching Interests</h3><div className="interest-tags">{tags.map(x => <span key={x}>{x}</span>)}</div></>}
      <div className="actions biography-actions"><Link className="btn" to={`/speaker-invite?instructor=${s.id}`}>Invite for an Event ↗</Link><Link to="/courses">← Our Instructors</Link></div></div>
  </div>
}
