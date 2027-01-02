import { useData } from './data'

export default function Announcements() {
  const { data } = useData<{ id: number; text: string; link: string }>('/api/v1/announcements/')
  if (!data.length) return null
  return <div className="hikmah-banner"><div className="ticker">{data.map(a => a.link
    ? <a key={a.id} href={a.link}>{a.text}</a> : <span key={a.id}>{a.text}</span>)}</div></div>
}
