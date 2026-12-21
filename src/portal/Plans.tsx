import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import subscriptionService from '../services/subscriptionService'

const plans = { learner: { name: 'Learner', courses: 2, monthly: 30000, annual: 300000 }, advanced: { name: 'Advanced Learner', courses: 3, monthly: 50000, annual: 480000 } }
// Turn on only after the backend charges by plan and billing cycle.
const enabled = import.meta.env.VITE_PLANS_ENABLED === 'true'
const money = (n: number) => `UGX ${n.toLocaleString('en-US')}`

export default function Plans() {
  const { isAuthenticated } = useAuth()
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('annual')
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const pay = async (plan: string) => {
    setMsg('Redirecting to payment…')
    try { window.location.href = (await subscriptionService.initiate(code.trim() || undefined, plan, cycle)).redirect_url }
    catch { setMsg('Payment could not be started. Check your discount code and try again.') }
  }
  return <section className="section"><div className="wrap"><h2>Learning plans</h2>
    <div className="billing-switch" role="group">{(['monthly', 'annual'] as const).map(c =>
      <button key={c} type="button" aria-pressed={cycle === c} onClick={() => setCycle(c)}>{c === 'monthly' ? 'Monthly' : 'Annually'}</button>)}</div>
    <div className="field"><label htmlFor="code">Discount code</label><input id="code" value={code} onChange={e => setCode(e.target.value)} /></div>
    <div className="series-grid">{Object.entries(plans).map(([key, p]) => <article className="offer" key={key}>
      <h3>{p.name}</h3><p>{p.courses} active courses</p><p><strong>{money(p[cycle])}</strong> per {cycle === 'annual' ? 'year' : 'month'}</p>
      {!isAuthenticated ? <Link className="btn" to="/account">Log in to subscribe</Link>
        : <button className="btn" disabled={!enabled} onClick={() => pay(key)}>{enabled ? 'Subscribe' : 'Payment not yet available'}</button>}
    </article>)}</div><p role="status">{msg}</p></div></section>
}
