import { useEffect, useState, type FormEvent } from 'react'
import api from '../services/api'
import SocialButtons from './SocialButtons'

interface Info { email: string | null; status: string | null; connected: string[] }
const url = '/api/v1/auth/hikmah-email/'

export default function HikmahEmail() {
  const [info, setInfo] = useState<Info | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { api.get(url).then(r => setInfo(r.data)).catch(() => setMsg('Could not load your Hikmah email status.')) }, [])
  const apply = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const reason = new FormData(e.currentTarget).get('reason')
    try { setInfo((await api.post(url, { reason })).data); setMsg('Application sent.') }
    catch { setMsg('Your application could not be sent.') }
  }
  return <div className="form"><h3>Hikmah email</h3>
    {info?.email ? <p>{info.email}. You can log in with this address. If you have not set its password, use the link in its inbox.</p>
      : info?.status === 'pending' ? <p>Your application is waiting for approval.</p>
      : info && <form onSubmit={apply}>
        {info.status === 'rejected' && <p>Your last application was not approved.</p>}
        <div className="field"><label htmlFor="reason">Why do you need a Hikmah email?</label><textarea id="reason" name="reason" required maxLength={500} /></div>
        <button className="btn">Apply</button></form>}
    <p role="status">{msg}</p>
    <h3>Other sign-in methods</h3>
    <p>{info?.connected.length ? `Connected: ${info.connected.join(', ')}` : 'None connected yet.'}</p>
    <SocialButtons />
  </div>
}
