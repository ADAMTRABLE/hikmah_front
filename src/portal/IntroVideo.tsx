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
  if (!url) return null
  return <section className="section"><div className="wrap"><h2>Introduction</h2>
    {/\.(mp4|webm)(\?|$)/i.test(url) ? <video className="introvideo" src={url} controls preload="metadata" />
      : <iframe className="introvideo" src={embed(url)} title="Introduction to Hikmah Academy" allow="fullscreen; picture-in-picture" allowFullScreen />}
  </div></section>
}
