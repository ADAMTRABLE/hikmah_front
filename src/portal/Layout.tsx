import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Footer from './pages/Footer'
import { AudioProvider } from './audio'
import Announcements from './Announcements'
import { modules } from './modules'
import api from '../services/api'
import './portal.css'
import './theme.css'

const nav = [['/', 'Home'], ['/about', 'About'], ['/programs', 'Programs'], ['/library', 'Library'], ['/events', 'Events'], ['/team', 'Our Team'], ['/contact', 'Contact Us'], ['/faq', 'FAQs']]

export default function Layout({ children }: { children?: React.ReactNode }) {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [video, setVideo] = useState('')
  const [info, setInfo] = useState<{ title: string; text: string } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { setOpen(false); setVideo(''); setInfo(null); window.scrollTo(0, 0) }, [pathname])
  useEffect(() => { if (video || info) dialog.current?.showModal(); else dialog.current?.close() }, [video, info])

  const filter = () => {
    const c = document.querySelector<HTMLElement>('.chip[aria-pressed="true"]')?.dataset.category ?? 'All'
    const q = document.querySelector<HTMLInputElement>('#search')?.value.toLowerCase() ?? ''
    document.querySelectorAll<HTMLElement>('.module').forEach(card => {
      const m = modules.find(x => x.code === card.dataset.code)
      card.hidden = (c !== 'All' && m?.category !== c) || !card.textContent?.toLowerCase().includes(q)
    })
  }
  const sponsor = () => {
    const plan = document.querySelector<HTMLSelectElement>('#sponsor-plan')?.value
    const annual = document.querySelector<HTMLInputElement>('input[name="sponsor-billing-cycle"]:checked')?.value === 'annual'
    const month = plan === 'advanced' ? 50000 : 30000, year = plan === 'advanced' ? 480000 : 300000
    const set = (id: string, text: string) => { const el = document.getElementById(id); if (el) el.textContent = text }
    const ugx = (n: number) => `UGX ${n.toLocaleString('en-US')}`
    set('sponsor-total', ugx(annual ? year : month))
    set('sponsor-period', annual ? `${ugx(year / 12)} per month equivalent · One year of study` : 'One month of study')
    set('sponsor-saving', annual ? `Save ${ugx(month * 12 - year)} per year` : '')
    set('sponsor-course-limit', `Up to ${plan === 'advanced' ? 3 : 2} active courses`)
  }
  const change = (e: FormEvent) => {
    const t = e.target as HTMLInputElement
    if (t.id === 'search') filter()
    if (t.id === 'sponsor-plan' || t.name === 'sponsor-billing-cycle') sponsor()
  }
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
      document.querySelectorAll('.chip[data-category]').forEach(x => x.setAttribute('aria-pressed', String(x === chip)))
      filter()
    }
  }
  // Contact, enrolment, donation and sponsorship have no backend endpoint yet
  const sendContact = async (form: HTMLFormElement) => {
    let status = form.querySelector('.formstatus')
    if (!status) { status = document.createElement('p'); status.className = 'formstatus'; form.append(status) }
    status.textContent = 'Sending…'
    try { await api.post('/api/v1/enquiries/', Object.fromEntries(new FormData(form))); form.reset(); status.textContent = 'Your message has been sent.' }
    catch { status.textContent = 'Your message could not be sent. Please try again or email academy@hikmahsociety.org.' }
  }
  const pay = async (form: HTMLFormElement) => {
    let status = form.querySelector('.formstatus')
    if (!status) { status = document.createElement('p'); status.className = 'formstatus'; form.append(status) }
    const value = (s: string) => form.querySelector<HTMLInputElement>(s)?.value ?? ''
    const donor = { name: value('[name="donor-name"]'), email: value('[name="donor-email"]'), phone: value('[name="donor-phone"]') }
    const body = form.id === 'donation-form'
      ? { ...donor, kind: 'donation', cause: value('#donation-cause'), amount: value('#donation-amount') }
      : { ...donor, kind: 'sponsorship', plan: value('#sponsor-plan'), billing_cycle: value('[name="sponsor-billing-cycle"]:checked') }
    status.textContent = 'Redirecting to payment…'
    try { window.location.assign((await api.post('/api/v1/donations/', body)).data.redirect_url) }
    catch (err) { status.textContent = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Payment could not be started. Please try again.' }
  }
  const submit = (e: FormEvent) => {
    const form = e.target as HTMLFormElement
    if (e.isDefaultPrevented() || form.closest('.legacy')) return
    e.preventDefault()
    if (form.id === 'contact-form') { sendContact(form); return }
    if (form.id === 'donation-form' || form.id === 'sponsorship-form') { pay(form); return }
    let status = form.querySelector('.formstatus')
    if (!status) { status = document.createElement('p'); status.className = 'formstatus'; form.append(status) }
    status.textContent = 'This is not yet available online. Nothing was sent or charged. Please email academy@hikmahsociety.org.'
  }

  return <div className="portal" onClick={click} onSubmit={submit} onChange={change}>
    <div className="site-sticky"><header className="nav"><div className="wrap">
      <Link className="brand" to="/"><img src="/portal/img0.png" alt="Hikmah emblem" /><div><b>Hikmah Academy</b><small className="brand-tagline"><span>Seek.</span><span>Learn.</span><span>Serve.</span></small></div></Link>
      <button className="menubtn" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <nav className={`navlinks ${open ? 'open' : ''}`}>
        {nav.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        {(user?.is_staff || (user as { is_inkwell?: boolean } | null)?.is_inkwell) && <NavLink to="/inkwell">Inkwell Desk</NavLink>}
        <Link className="btn" to="/donate">Donate</Link>
        <div className="nav-account"><Link className="account-link" to="/account">{user ? 'My Account' : 'Log In'}</Link></div>
      </nav>
    </div></header>
    <Announcements />
    </div>
    <AudioProvider><main id="main">{children ?? <Outlet />}</main></AudioProvider>
    <Footer />
    <dialog ref={dialog} className="lecture-player-dialog" onClose={() => { setVideo(''); setInfo(null) }}>
      <button className="lecture-player-close" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      {video && <div className="lecture-player-frame"><iframe title="Lecture playlist" allowFullScreen src={`https://www.youtube.com/embed?listType=playlist&list=${encodeURIComponent(video)}`} /></div>}
      {info && <><h2>{info.title}</h2><p>{info.text}</p></>}
    </dialog>
  </div>
}
