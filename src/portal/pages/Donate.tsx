import { useState, type FormEvent } from 'react'
import api from '../../services/api'

const causes = [
  ['Courses for Study', 'Help develop structured Islamic courses, recordings and learning materials.'],
  ['The Hikmah Tafsir Project', 'Support ongoing Qur’anic research and the publication of its findings.'],
  ['Hikmah Inkwell', 'Support helps sustain the writing, review and publication of thoughtful articles.'],
  ['Events and Public Learning', 'Support lectures, events and resources that benefit the wider community.'],
]

export default function Donate() {
  const [anonymous, setAnonymous] = useState(false)
  const [amount, setAmount] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  const pay = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = new FormData(e.currentTarget)
    setBusy(true); setStatus('Redirecting to payment…')
    try {
      const { data } = await api.post('/api/v1/donations/', { kind: 'donation', cause: 'General Support', amount,
        name: anonymous ? 'Anonymous' : v.get('name'), email: v.get('email'), phone: v.get('phone') })
      window.location.assign(data.redirect_url)
    } catch (err) {
      setStatus((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Payment could not be started. Please try again.')
      setBusy(false)
    }
  }

  return <div className="pageview"><section className="section simple-donate"><div className="wrap support-donate-layout">
    <div className="support-hikmah-copy"><h1>Support Hikmah</h1><p>Your contribution helps us make meaningful Islamic education and research accessible to more people.</p>
      <div className="support-programs">{causes.map(([title, text]) => <article key={title}><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></div>
    <div className="donate-single"><h2>Make a Donation</h2>
      <form id="donation-form" onSubmit={pay}>
        <div className="field donor-identity"><label htmlFor="donor-name">Your Name</label>
          <input id="donor-name" name="name" autoComplete="name" maxLength={100} required={!anonymous} disabled={anonymous} placeholder="Enter your name" />
          <label className="donor-anonymous"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} /> <span>Donate anonymously</span></label></div>
        <div className="field"><label htmlFor="donor-email">Email</label><input id="donor-email" name="email" type="email" autoComplete="email" required /></div>
        <div className="field"><label htmlFor="donor-phone">Telephone (optional)</label><input id="donor-phone" name="phone" type="tel" autoComplete="tel" /></div>
        <div className="field"><label htmlFor="donation-amount">Amount (UGX)</label>
          <div className="donation-presets" role="group" aria-label="Suggested donation amounts">{[10000, 20000, 30000, 50000, 100000].map(n =>
            <button key={n} type="button" aria-pressed={amount === String(n)} onClick={() => setAmount(String(n))}>{n.toLocaleString('en-US')}</button>)}</div>
          <input id="donation-amount" type="number" min={1000} max={100000000} step={1} required placeholder="Enter your own amount" value={amount} onChange={e => setAmount(e.target.value)} /></div>
        <p className="formhint">You choose mobile money or card on the secure payment page.</p>
        <button className="btn" type="submit" disabled={busy}>Continue to Payment</button>
        <p className="formstatus" role="status">{status}</p>
      </form></div>
  </div></section></div>
}
