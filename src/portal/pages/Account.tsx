import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import authService, { type RegisterData } from '../../services/authService'
import Plans from '../Plans'
import SocialButtons from '../SocialButtons'
import HikmahEmail from '../HikmahEmail'

const professions = ['Education & Research', 'Healthcare & Medicine', 'Engineering & Architecture', 'Information Technology', 'Business & Entrepreneurship', 'Finance & Accounting', 'Law & Legal Services', 'Public Administration & Government', 'Religious & Islamic Studies', 'Media & Communications', 'Arts, Design & Creative Services', 'Student', 'Other']
const signupFields: [string, string, string][] = [['first_name', 'First name', 'text'], ['last_name', 'Last name', 'text'], ['email', 'Email', 'email'], ['contact', 'Telephone', 'tel'], ['location', 'Location', 'text'], ['date_of_birth', 'Date of birth', 'date'], ['occupation', 'Occupation', 'text']]

export default function Account() {
  const { user, login, logout } = useAuth()
  const [params, setParams] = useSearchParams()
  const signup = params.get('mode') === 'signup'
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); e.stopPropagation()
    const v = Object.fromEntries(new FormData(e.currentTarget)) as unknown as RegisterData
    setBusy(true); setMsg('')
    try {
      if (signup) await authService.register(v)
      await login(v.username, v.password)
    } catch (err) {
      const d = (err as { response?: { data?: Record<string, unknown> } }).response?.data
      setMsg(signup && d ? Object.entries(d).map(([k, m]) => `${k}: ${String(m)}`).join(' | ') : 'Invalid username or password.')
    }
    setBusy(false)
  }
  const input = ([name, label, type]: [string, string, string]) => <div className="field" key={name}><label htmlFor={name}>{label}</label>
    <input id={name} name={name} type={type} required minLength={signup && name === 'password' ? 12 : undefined} /></div>
  return <>
    <section className="page-banner"><div className="wrap"><h1>My Hikmah Account</h1></div></section>
    <section className="section"><div className="wrap">{user ? <>
      <h2>Welcome, {user.first_name || user.username}</h2>
      <p>Subscription: {user.is_subscribed ? 'Active' : 'Not active'}</p>
      <p><Link className="btn" to="/my/learning">My Learning</Link> {user.is_staff && <Link className="btn secondary" to="/admin">Admin</Link>} <button className="btn secondary" onClick={logout}>Log out</button></p>
      <HikmahEmail />
    </> : <form className="form" key={String(signup)} onSubmit={submit}>
      <h3>{signup ? 'Create your account' : 'Log in'}</h3>
      {input(['username', signup ? 'Username' : 'Email or username', 'text'])}
      {signup && <>{signupFields.map(input)}<div className="field"><label htmlFor="profession">Profession</label><select id="profession" name="profession" required defaultValue=""><option value="" disabled>Select your profession</option>{professions.map(p => <option key={p}>{p}</option>)}</select></div></>}
      {input(['password', signup ? 'Password (12 or more characters)' : 'Password', 'password'])}
      <button className="btn" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Log in'}</button>
      <p className="formstatus" role="alert">{msg}</p>
      {!signup && <p><Link to="/reset-password">Forgot password?</Link></p>}
      <SocialButtons />
      <button type="button" className="linkbtn" onClick={() => setParams({ mode: signup ? 'login' : 'signup' })}>{signup ? 'I already have an account' : 'Create an account'}</button>
    </form>}</div></section>
    <Plans />
  </>
}
