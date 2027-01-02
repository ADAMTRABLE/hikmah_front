import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from './data'
import PageBanner from './PageBanner'
import { surahs } from './surahs'

interface Item { id: number; ayah: number; kind: string; title: string; body: string; url: string; file: string | null; is_locked: boolean }

function Resource({ r }: { r: Item }) {
  const src = r.file || r.url
  return <article className="article-card"><span className="eyebrow">{r.kind}</span><h3>{r.title}</h3>
    {r.is_locked ? <p><Link to="/account">Available with Premium</Link></p> : <>
      {r.body.split(/\n\s*\n/).filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}
      {src && r.kind === 'audio' && <audio controls src={src} style={{ width: '100%' }} />}
      {src && r.kind === 'video' && (/\.(mp4|webm)(\?|$)/i.test(src) ? <video className="introvideo" controls src={src} />
        : <iframe className="introvideo" title={r.title} allowFullScreen src={src.replace('watch?v=', 'embed/').replace('vimeo.com/', 'player.vimeo.com/video/').replace('player.player.', 'player.')} />)}
      {src && r.kind !== 'audio' && r.kind !== 'video' && <a className="btn secondary" href={src} target="_blank" rel="noreferrer">Open {r.kind === 'pdf' ? 'PDF' : 'file'}</a>}
    </>}
  </article>
}

export default function Tafsir() {
  const [surah, setSurah] = useState(1)
  const [ayah, setAyah] = useState(1)
  const { data, state } = useData<Item>(`/api/v1/tafsir/?surah=${surah}`)
  const items = data.filter(r => r.ayah === ayah)
  const published = new Set(data.map(r => r.ayah))
  return <div className="pageview"><PageBanner eyebrow="The Hikmah Tafsir Project" title="The Wisdom of Divine Expression" />
    <section className="section"><div className="wrap">
      <div className="field"><label htmlFor="surah">Surah</label><select id="surah" value={surah} onChange={e => { setSurah(Number(e.target.value)); setAyah(1) }}>
        {surahs.map(([name], i) => <option key={name} value={i + 1}>{String(i + 1).padStart(3, '0')} {name}</option>)}</select></div>
      <h2>Ayahs</h2>
      <div className="surahlist">{Array.from({ length: surahs[surah - 1][1] }, (_, i) => i + 1).map(n =>
        <button key={n} type="button" className="chip" aria-pressed={ayah === n} onClick={() => setAyah(n)}>{n}{published.has(n) ? ' •' : ''}</button>)}</div>
      <h2>{surahs[surah - 1][0]} {surah}:{ayah}</h2>
      {!items.length && <div className="empty-state">{state === 'loading' ? 'Loading…' : state === 'error' ? 'Could not load the research.' : 'Nothing has been published for this ayah yet.'}</div>}
      <div className="series-grid">{items.map(r => <Resource key={r.id} r={r} />)}</div>
    </div></section></div>
}
