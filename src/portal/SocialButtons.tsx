import { useEffect, useState } from 'react'
import api from '../services/api'
import authService from '../services/authService'

const providers = [
  { key: 'google', label: 'Google', id: import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined, url: 'https://accounts.google.com/o/oauth2/v2/auth' },
  { key: 'microsoft', label: 'Microsoft', id: import.meta.env.VITE_MICROSOFT_CLIENT_ID as string | undefined, url: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize' },
]
const icons: Record<string, React.ReactNode> = {
  google: <svg aria-hidden={"true"} className={"contact-icon"} fill={"none"} stroke={"currentColor"} strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"1.7"} viewBox={"0 0 24 24"}><path d={"M20.5 12a8.5 8.5 0 1 1-2.6-6.1M12 12h8.5v2"} /></svg>,
  microsoft: <svg width="20" height="20" viewBox="0 0 21 21" aria-hidden="true"><path fill="#f25022" d="M1 1h9v9H1z" /><path fill="#7fba00" d="M11 1h9v9h-9z" /><path fill="#00a4ef" d="M1 11h9v9H1z" /><path fill="#ffb900" d="M11 11h9v9h-9z" /></svg>,
}

export default function SocialButtons({ signup = false }: { signup?: boolean }) {
  const [msg, setMsg] = useState('')

  useEffect(() => {
    // The provider returns here with the token in the address
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const token = hash.get('id_token')
    const [state, nonce, provider] = ['oidc_state', 'oidc_nonce', 'oidc_provider'].map(k => sessionStorage.getItem(k))
    if (!token || !provider || hash.get('state') !== state) return
    window.history.replaceState(null, '', window.location.pathname)
    sessionStorage.removeItem('oidc_state')
    const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    if (claims.nonce !== nonce) return
    api.post(`/api/v1/auth/social/${provider}/`, { credential: token }).then(({ data }) => {
      authService.saveTokens(data.access, data.refresh)
      // New members finish their profile first; everyone else goes home
      return api.get('/api/v1/auth/me/').then(({ data: me }) =>
        window.location.assign(me.is_staff || (me.date_of_birth && me.profession && me.occupation) ? '/' : '/account'))
    }).catch(err => setMsg(err.response?.data?.detail ?? 'Sign-in failed.'))
  }, [])

  const start = (p: typeof providers[number]) => {
    if (!p.id) { setMsg(`${p.label} sign-in is not configured yet.`); return }
    const state = crypto.randomUUID(), nonce = crypto.randomUUID()
    sessionStorage.setItem('oidc_state', state); sessionStorage.setItem('oidc_nonce', nonce); sessionStorage.setItem('oidc_provider', p.key)
    const q = new URLSearchParams({ client_id: p.id, response_type: 'id_token', redirect_uri: `${window.location.origin}/account`,
      scope: 'openid profile email', state, nonce, prompt: 'select_account' })
    window.location.assign(`${p.url}?${q}`)
  }

  return <div className="social-auth"><p className="auth-divider">Or continue with</p>
    {providers.map(p => <button key={p.key} type="button" className="btn secondary provider-btn" onClick={() => start(p)}>
      {icons[p.key]}<span>{signup ? 'Sign Up with' : 'Continue with'} {p.label}</span></button>)}
    <p className="formstatus" role="status">{msg}</p>
  </div>
}
