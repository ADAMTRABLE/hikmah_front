import { useData } from './data'

export default function Announcements() {
  const { data } = useData<{ id: number; text: string; link: string }>('/api/v1/announcements/')
  if (!data.length) return null
  return <aside className="announcement-strip" aria-label="Academy announcements"><div className="wrap announcement-inner"><span className="announcement-label">Announcements</span>
    <div className="announcement-viewport"><div className="announcement-track">{[0, 1].map(copy => <div className="announcement-group" key={copy} aria-hidden={copy === 1 || undefined}>
      {data.map(a => a.link ? <a key={a.id} href={a.link} tabIndex={copy ? -1 : undefined}>{a.text}</a> : <span className="announcement-info" key={a.id}>{a.text}</span>)}</div>)}</div></div></div></aside>
}
