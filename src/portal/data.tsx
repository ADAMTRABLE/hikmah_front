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

interface Ev { id: number; title: string; event_date: string; location: string; description: string; registration_url: string }
function Card({ e }: { e: Ev }) {
  const d = new Date(e.event_date + 'T12:00:00')
  return <article className="event-card">
    <div className="event-date"><strong>{d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</strong><span>{d.getFullYear()}</span></div>
    <div className="event-info"><div className="eyebrow">Scheduled</div><h3>{e.title}</h3>{e.location && <p>{e.location}</p>}{e.description && <p>{e.description}</p>}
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
export function EventList({ limit }: { limit?: number }) {
  const { data, state } = useData<Ev>('/api/v1/events/')
  const today = new Date().toLocaleDateString('en-CA')
  const sorted = [...data].sort((a, b) => a.event_date.localeCompare(b.event_date))
  const upcoming = sorted.filter(e => e.event_date >= today)
  const none = <Note state={state} empty="No upcoming events have been announced." />
  if (limit) return <Loop items={upcoming} empty={none} />
  return <>{([['Upcoming Events', upcoming, none], ['Past Events', sorted.filter(e => e.event_date < today).reverse(), <Note state={state} empty="No past events have been listed." />]] as const).map(([title, items, empty]) =>
    <div className="event-section" key={title}><h3 className="event-group-title">{title}</h3><Loop items={items} double empty={empty} /></div>)}</>
}
export interface Sheikh { id: number; name: string; title: string; bio: string; is_active?: boolean }
const initials = (n: string) => n.split(' ').map(x => x[0]).slice(0, 2).join('')
export function TeamList() {
  const { data, state } = useData<Sheikh>('/api/v1/events/sheikhs/')
  const list = data.filter(s => s.is_active !== false)
  if (!list.length) return <Note state={state} empty="Instructor profiles coming soon." />
  return <>{list.map(s => <article className="teamcard" key={s.id}>
    <div className="teamphoto"><span className="initials">{initials(s.name)}</span></div>
    <div><h3>{s.name}</h3><p className="role">{s.title}</p>
      <Link className="btn secondary" to={`/instructor?id=${s.id}`}>Biography</Link>
      <Link className="text-action" to={`/events?instructor=${s.id}`}>Invite for an event</Link></div>
  </article>)}</>
}
export function Biography() {
  const id = Number(useSearchParams()[0].get('id'))
  const { data, state } = useData<Sheikh>('/api/v1/events/sheikhs/')
  const s = data.find(x => x.id === id) ?? data[0]
  if (!s) return <Note state={state} empty="No biography available." />
  return <div><h2>{s.name}</h2><p className="lede">{s.title}</p><p>{s.bio}</p></div>
}
