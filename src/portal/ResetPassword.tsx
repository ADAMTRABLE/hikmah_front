import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import PageBanner from './PageBanner'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token'), uid = params.get('uid')
  const [msg, setMsg] = useState('')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const { data } = await api.post(`/api/v1/auth/password/${token ? 'reset' : 'forgot'}/`, token ? { ...v, uid, token } : v)
      setMsg(data.detail)
    } catch (err) {
      setMsg((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Something went wrong. Try again.')
    }
  }
  return <><PageBanner eyebrow="My Hikmah Account" title={token ? 'Set password' : 'Forgot password'} />
    <section className="section"><div className="wrap"><form className="form" onSubmit={submit}>
      <div className="field">{token
        ? <><label htmlFor="password">New password (12 or more characters)</label><input id="password" name="password" type="password" minLength={12} required /></>
        : <><label htmlFor="email">Your email</label><input id="email" name="email" type="email" required /></>}</div>
      <button className="btn">{token ? 'Save password' : 'Send link'}</button>
      <p role="status">{msg}</p><Link to="/account">Back to log in</Link>
    </form></div></section></>
}
