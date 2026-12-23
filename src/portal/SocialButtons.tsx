import { useEffect, useRef, useState } from 'react'
import api from '../services/api'
import authService from '../services/authService'

const googleId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const microsoftId = import.meta.env.VITE_MICROSOFT_CLIENT_ID as string | undefined

type Google = { accounts: { id: { initialize: (o: object) => void; renderButton: (el: HTMLElement, o: object) => void } } }

export default function SocialButtons() {
  const box = useRef<HTMLDivElement>(null)
  const [msg, setMsg] = useState('')

  // Works for signing in, and for connecting a provider while already signed in
  const finish = async (provider: string, credential: string) => {
    try {
      const { data } = await api.post(`/api/v1/auth/social/${provider}/`, { credential })
      authService.saveTokens(data.access, data.refresh)
      window.location.assign('/account')
    } catch (err) {
      setMsg((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Sign-in failed.')
    }
  }

  useEffect(() => {
    // Microsoft returns here with the token in the address
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const token = hash.get('id_token')
    if (token && hash.get('state') === sessionStorage.getItem('ms_state')) {
      window.history.replaceState(null, '', window.location.pathname)
      const claims = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
      if (claims.nonce === sessionStorage.getItem('ms_nonce')) finish('microsoft', token)
      sessionStorage.removeItem('ms_state'); sessionStorage.removeItem('ms_nonce')
    }
    if (!googleId) return
    const draw = () => {
      const g = (window as unknown as { google?: Google }).google
      if (!g || !box.current) return
      g.accounts.id.initialize({ client_id: googleId, callback: (r: { credential: string }) => finish('google', r.credential) })
      g.accounts.id.renderButton(box.current, { theme: 'outline', size: 'large', width: 320, text: 'continue_with' })
    }
    if ((window as unknown as { google?: Google }).google) { draw(); return }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.onload = draw
    document.head.append(script)
  }, [])

  const microsoft = () => {
    const state = crypto.randomUUID(), nonce = crypto.randomUUID()
    sessionStorage.setItem('ms_state', state); sessionStorage.setItem('ms_nonce', nonce)
    const q = new URLSearchParams({ client_id: microsoftId!, response_type: 'id_token', response_mode: 'fragment',
      redirect_uri: `${window.location.origin}/account`, scope: 'openid profile email', state, nonce, prompt: 'select_account' })
    window.location.assign(`https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${q}`)
  }

  return <div className="socialbuttons">
    {googleId && <div ref={box} />}
    {microsoftId && <button type="button" className="btn secondary" onClick={microsoft}>Continue with Microsoft</button>}
    <p role="alert">{msg}</p>
  </div>
}
