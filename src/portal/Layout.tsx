import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Footer from './pages/Footer'
import { modules } from './modules'
import './portal.css'
import './theme.css'

const nav = [['/', 'Home'], ['/about', 'About'], ['/programs', 'Programs'], ['/courses', 'Courses'], ['/library', 'Library'], ['/events', 'Events'], ['/team', 'Our Team'], ['/contact', 'Contact Us'], ['/faq', 'FAQs']]

export default function Layout() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [video, setVideo] = useState('')
  const [info, setInfo] = useState<{ title: string; text: string } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { setOpen(false); setVideo(''); setInfo(null); window.scrollTo(0, 0) }, [pathname])
  useEffect(() => { if (video || info) dialog.current?.showModal(); else dialog.current?.close() }, [video, info])

  // Behaviour for the static markup converted from index.html
  const click = (e: MouseEvent) => {
    const t = e.target as HTMLElement
    const watch = t.closest<HTMLElement>('.watch-here')
    if (watch) setVideo(watch.dataset.playlist ?? '')
    const more = t.closest<HTMLElement>('.module-details')
    const m = more && modules.find(x => x.code === more.dataset.code)
    if (m) setInfo({ title: m.title, text: m.description })
    const chip = t.closest<HTMLElement>('.chip[data-category]')
    if (chip) {
      const c = chip.dataset.category
      document.querySelectorAll('.chip[data-category]').forEach(x => x.setAttribute('aria-pressed', String(x === chip)))
      document.querySelectorAll<HTMLElement>('.module').forEach(card => { card.hidden = c !== 'All' && modules.find(x => x.code === card.dataset.code)?.category !== c })
    }
  }
  // Contact, enrolment, donation and sponsorship have no backend endpoint yet
  const submit = (e: FormEvent) => {
    const form = e.target as HTMLFormElement
    if (form.closest('.legacy')) return
    e.preventDefault()
    let status = form.querySelector('.formstatus')
    if (!status) { status = document.createElement('p'); status.className = 'formstatus'; form.append(status) }
    status.textContent = 'This is not yet available online. Nothing was sent or charged. Please email academy@hikmahsociety.org.'
  }

  return <div className="portal" onClick={click} onSubmit={submit}>
    <header className="nav"><div className="wrap">
      <Link className="brand" to="/"><img src="/portal/img0.png" alt="Hikmah emblem" /><div><b>Hikmah Academy</b><small className="brand-tagline"><span>Seek.</span><span>Learn.</span><span>Serve.</span></small></div></Link>
      <button className="menubtn" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <nav className={`navlinks ${open ? 'open' : ''}`}>
        {nav.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        <Link className="btn" to="/donate">Donate</Link>
        <div className="nav-account"><Link className="account-link" to="/account">{user ? 'My Account' : 'Log In'}</Link></div>
      </nav>
    </div></header>
    <main id="main"><Outlet /></main>
    <Footer />
    <dialog ref={dialog} className="lecture-player-dialog" onClose={() => { setVideo(''); setInfo(null) }}>
      <button className="lecture-player-close" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      {video && <div className="lecture-player-frame"><iframe title="Lecture playlist" allowFullScreen src={`https://www.youtube.com/embed?listType=playlist&list=${encodeURIComponent(video)}`} /></div>}
      {info && <><h2>{info.title}</h2><p>{info.text}</p></>}
    </dialog>
  </div>
}
