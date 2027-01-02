import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from './data'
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
  const [find, setFind] = useState('')
  const [num, setNum] = useState('')
  const { data, state } = useData<Item>(`/api/v1/tafsir/?surah=${surah}`)
  const items = data.filter(r => r.ayah === ayah)
  const published = new Set(data.map(r => r.ayah))
  return <div className="pageview"><section className="page-banner"><div className="flowphotos" aria-hidden="true"><span /><span /><span /></div><div className="wrap">
      <Link className="btn secondary back-programs" to="/programs">← Back to Programs</Link><div className="eyebrow">Qur’anic research</div><h1>The Hikmah Tafsir Project</h1></div></section>
    <section className="section"><div className="wrap tafsir-wide">
      <div className="sectionhead"><h2>The Wisdom of Divine Expression</h2><p className="lede">Explore published research, reflections and study materials for each ayah.</p></div>
      <div className="tafsir-layout">
        <aside className="curriculum-panel tafsir-selectors">
          <div className="surah-selector"><h3>Surahs</h3><input type="search" aria-label="Search surahs" placeholder="Search surahs" value={find} onChange={e => setFind(e.target.value)} />
            <div id="surah-list">{surahs.map(([name], i) => `${i + 1} ${name}`.toLowerCase().includes(find.trim().toLowerCase()) &&
              <button key={name} type="button" className="curriculum-item" aria-current={surah === i + 1} onClick={() => { setSurah(i + 1); setAyah(1); setNum('') }}>{String(i + 1).padStart(3, '0')} {name}</button>)}</div></div>
          <div className="ayah-selector"><h3>Ayahs</h3><input type="search" inputMode="numeric" aria-label="Find ayah number" placeholder="Ayah no." value={num} onChange={e => setNum(e.target.value)} />
            <div id="ayah-list">{Array.from({ length: surahs[surah - 1][1] }, (_, i) => i + 1).filter(n => String(n).startsWith(num.trim())).map(n =>
              <button key={n} type="button" className="curriculum-item" aria-current={ayah === n} onClick={() => setAyah(n)}>{n}{published.has(n) ? ' •' : ''}</button>)}</div></div>
        </aside>
        <div className="tafsir-content"><h2>{surahs[surah - 1][0]} {surah}:{ayah}</h2>
          {!items.length && <div className="empty-state">{state === 'loading' ? 'Loading…' : state === 'error' ? 'Could not load the research.' : 'Nothing has been published for this ayah yet.'}</div>}
          {items.map(r => <Resource key={r.id} r={r} />)}</div>
      </div>
    </div></section></div>
}
