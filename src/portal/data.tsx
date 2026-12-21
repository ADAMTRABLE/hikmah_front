import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

export function useData<T>(url: string) {
  const [data, setData] = useState<T[]>([])
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  useEffect(() => {
    api.get(url).then(r => { setData(r.data.results ?? r.data); setState('ok') }).catch(() => setState('error'))
  }, [url])
  return { data, state }
}
const Note = ({ state, empty }: { state: string; empty: string }) =>
  <div className="empty-state">{state === 'loading' ? 'Loading…' : state === 'error' ? 'Could not load this. Refresh the page.' : empty}</div>

interface Ev { id: number; title: string; event_date: string; location: string; description: string; registration_url: string }
export function EventList({ limit }: { limit?: number }) {
  const { data, state } = useData<Ev>('/api/v1/events/')
  const today = new Date().toLocaleDateString('en-CA')
  const sorted = [...data].sort((a, b) => a.event_date.localeCompare(b.event_date))
  const upcoming = sorted.filter(e => e.event_date >= today)
  const list = limit ? upcoming.slice(0, limit) : [...upcoming, ...sorted.filter(e => e.event_date < today).reverse()]
  if (!list.length) return <Note state={state} empty="No upcoming events have been announced." />
  return <div className="event-list">{list.map(e => {
    const d = new Date(e.event_date + 'T12:00:00')
    return <article className="event-card" key={e.id}>
      <div className="event-date"><strong>{d.getDate()}</strong><span>{d.toLocaleString('en-GB', { month: 'short', year: 'numeric' })}</span></div>
      <div className="event-info"><h3>{e.title}</h3><p>{e.location}{e.event_date < today ? ' (past)' : ''}</p><p>{e.description}</p>
        {e.registration_url && e.event_date >= today && <a href={e.registration_url} target="_blank" rel="noreferrer">Register</a>}</div>
    </article>
  })}</div>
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
