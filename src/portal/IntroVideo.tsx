import { useEffect, useState } from 'react'
import api from '../services/api'

const embed = (url: string) => {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`
  const vimeo = url.match(/vimeo\.com\/(\d+)/)
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : url
}

export default function IntroVideo() {
  const [url, setUrl] = useState('')
  useEffect(() => { api.get('/api/v1/site/').then(r => setUrl(r.data.intro_video_url)).catch(() => {}) }, [])
  return <div className="intro-video-box" aria-label="Academy introduction video">
    {!url ? <div className="intro-screen"><div className="intro-play" aria-hidden="true">▶</div><div className="eyebrow">Welcome to Hikmah Academy</div><h3>Get to know the Academy</h3><p>Introduction video coming soon</p></div>
      : /\.(mp4|webm)(\?|$)/i.test(url) ? <video className="introvideo" src={url} controls preload="metadata" />
      : <iframe className="introvideo" src={embed(url)} title="Introduction to Hikmah Academy" allow="fullscreen; picture-in-picture" allowFullScreen />}
    <div className="intro-caption">Introduction to Hikmah Academy {!url && <span>Coming soon</span>}</div>
  </div>
}
