import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import authService from '../services/authService'
import SocialButtons from './SocialButtons'
import HikmahEmail from './HikmahEmail'

const professions = ["Education & Research", "Healthcare & Medicine", "Engineering & Architecture", "Information Technology", "Business & Entrepreneurship", "Finance & Accounting", "Law & Legal Services", "Public Administration & Government", "Religious & Islamic Studies", "Media & Communications", "Arts, Design & Creative Services", "Agriculture & Environment", "Social & Community Services", "Skilled Trades & Technical Services", "Transport & Logistics", "Hospitality & Tourism", "Sales & Customer Service", "Student / No Profession Yet", "Other / Not Applicable"]
type Values = Record<string, string>
const Field = ({ name, label, type = 'text', ...rest }: { name: string; label: string; type?: string } & React.InputHTMLAttributes<HTMLInputElement>) =>
  <div className="field"><label htmlFor={`account-${name}`}>{label}</label><input id={`account-${name}`} name={name} type={type} required {...rest} /></div>
const Profile = () => <>
  <Field name="date_of_birth" label="Date of Birth *" type="date" autoComplete="bday" />
  <div className="fields profile-pair"><div className="field"><label htmlFor="account-profession">Profession *</label>
    <select id="account-profession" name="profession" required defaultValue=""><option value="" disabled>Select your profession</option>{professions.map(p => <option key={p}>{p}</option>)}</select></div>
    <Field name="occupation" label="Occupation *" placeholder="e.g. Civil engineer" maxLength={100} /></div>
  <p className="formhint">Choose the broad professional field, then enter your current occupation or role.</p>
</>
const split = (name: string) => { const [first_name, ...rest] = name.trim().split(/\s+/); return { first_name, last_name: rest.join(' ') } }
const reason = (err: unknown) => {
  const d = (err as { response?: { data?: Record<string, unknown> } }).response?.data
  return d ? Object.values(d).map(String).join(' ') : 'Something went wrong. Please try again.'
}

export default function AccountPanel() {
  const { user, login, logout } = useAuth()
  const [params, setParams] = useSearchParams()
  const signup = params.get('mode') === 'signup'
  const [msg, setMsg] = useState('')
  const navigate = useNavigate()
  const values = (e: FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget)) as Values

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const { name, ...v } = values(e)
    setMsg('')
    try {
      if (signup) await authService.register({ ...v, ...split(name), username: v.email } as never)
      await login(v.email, v.password)
      navigate('/', { replace: true })
    } catch (err) { setMsg(signup ? reason(err) : 'Invalid email or password.') }
  }
  const complete = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const { name, ...v } = values(e)
    try { await api.patch('/api/v1/auth/me/', { ...v, ...split(name) }); window.location.reload() }
    catch (err) { setMsg(reason(err)) }
  }

  const info = user as (typeof user & { profession?: string; occupation?: string }) | null
  if (user && info && !user.is_staff && !(user.date_of_birth && info.profession && info.occupation)) return <div className="form" id="profile-panel">
    <div className="eyebrow">Required Account Setup</div><h3>Complete Your Profile</h3>
    <p>Before accessing My Hikmah Account, all members must provide these details, including those who sign in with Google or Microsoft.</p>
    <form onSubmit={complete}><Field name="name" label="Full Name *" defaultValue={`${user.first_name} ${user.last_name}`.trim()} /><Profile />
      <p className="formstatus" role="status">{msg}</p>
      <div className="actions"><button className="btn" type="submit">Save and Continue</button><button className="btn secondary" type="button" onClick={logout}>Log Out</button></div></form>
  </div>

  if (user) return <div className="form" id="account-dashboard">
    <div className="eyebrow">Account Overview</div><h3>Welcome, {user.first_name || user.username}</h3>
    <p>Subscription: {user.is_subscribed ? 'Active' : 'Not active'}</p>
    <div className="actions"><button className="btn" type="button" id="subscription-manage">Manage Subscription</button><button className="btn secondary" type="button" onClick={logout}>Log Out</button></div>
    <div className="actions"><Link className="btn secondary" to="/my/learning">My Learning</Link>{(user as { is_inkwell?: boolean }).is_inkwell && <Link className="btn secondary" to="/inkwell">Inkwell Desk</Link>}{user.is_staff && <Link className="btn secondary" to="/admin">Admin</Link>}</div>
    <HikmahEmail />
    <Link className="btn secondary" to="/essentials">Explore Modules →</Link>
  </div>

  return <div className="form" id="auth-panel">
    <div className="auth-tabs">{[['login', 'Log In'], ['signup', 'Sign Up']].map(([m, l]) =>
      <button key={m} type="button" className="chip" aria-pressed={signup === (m === 'signup')} onClick={() => { setMsg(''); setParams({ mode: m }) }}>{l}</button>)}</div>
    <form id="auth-form" key={String(signup)} onSubmit={submit}>
      <h3>{signup ? 'Create Your Account' : 'Log In'}</h3>
      {signup && <><Field name="name" label="Full Name *" autoComplete="name" maxLength={100} /><Profile /></>}
      <Field name="email" label="Email Address *" type={signup ? 'email' : 'text'} autoComplete="email" maxLength={150} />
      <Field name="password" label="Password *" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 12 : 1} maxLength={128} />
      <p className="formhint">{signup ? 'Choose a password of at least 12 characters. A subscription is separate from account registration.' : 'Sign in with your account details.'}</p>
      {!signup && <p className="formhint"><Link to="/reset-password">Forgot password?</Link></p>}
      <p className="formstatus" role="status">{msg}</p>
      <button className="btn" type="submit">{signup ? 'Create Account →' : 'Log In →'}</button>
    </form>
    <SocialButtons signup={signup} />
  </div>
}
