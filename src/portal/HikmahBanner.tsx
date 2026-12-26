import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function HikmahBanner() {
  const { user } = useAuth()
  const [info, setInfo] = useState<{ email: string | null; status: string | null } | null>(null)
  useEffect(() => { if (user) api.get('/api/v1/auth/hikmah-email/').then(r => setInfo(r.data)).catch(() => {}) }, [user])
  const text = !user ? 'Hikmah email: sign in to apply or to check your application →'
    : info?.email ? `Your Hikmah email ${info.email} is ready. You can use it to log in.`
    : info?.status === 'pending' ? 'Your Hikmah email application is awaiting approval.'
    : 'Get your Hikmah email. Apply from My Account →'
  return <div className="hikmah-banner"><Link to="/account">{text}</Link></div>
}
