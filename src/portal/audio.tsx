/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

// Temporary synthetic narration, matched by article title. Other articles use the device's read-aloud.
const recordings: Record<string, number> = { 'the myth of the majority': 65, 'a crisis of muslim identity': 92, 'the weakest home (society edition)': 69,
  'the weakest home (family edition)': 70, 'when others wrong you': 72, 'the alchemy of remorse': 84, 'before we say people are astray': 103 }

interface Track { id: number; title: string; body: string }
const Audio = createContext<{ button: (t: Track) => ReactNode }>({ button: () => null })
export const useAudio = () => useContext(Audio)

export function AudioProvider({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<Track | null>(null)
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState('')
  const el = useRef<HTMLAudioElement>(null)
  const run = useRef(0)
  const at = useRef(0)
  const file = track && recordings[track.title.trim().toLowerCase()]
  const synth = window.speechSynthesis

  const silence = () => { run.current++; synth?.cancel() }
  const speak = (t: Track) => {
    if (!synth) { setStatus('No recording or read-aloud is available on this device.'); return }
    silence()
    const my = run.current
    const parts = `${t.title}. ${t.body}`.replace(/ﷺ/g, ' peace and blessings be upon him ').replace(/ﷻ/g, ' glorified and exalted is He ').match(/.{1,180}(?:\s|$)|\S+/gs) ?? []
    const next = () => {
      if (my !== run.current) return
      if (at.current >= parts.length) { at.current = 0; setPlaying(false); setStatus('Finished listening'); return }
      const u = new SpeechSynthesisUtterance(parts[at.current])
      u.lang = 'en-GB'
      u.onend = () => { if (my === run.current) { at.current++; next() } }
      u.onerror = () => { if (my === run.current) { setPlaying(false); setStatus('Read-aloud stopped. Press play to try again.') } }
      synth.speak(u)
    }
    setPlaying(true); setStatus('Device read-aloud'); next()
  }
  const toggle = (t: Track) => {
    const recorded = recordings[t.title.trim().toLowerCase()]
    if (track?.id !== t.id) { silence(); at.current = 0; setPlaying(false); setTrack(t); setStatus(recorded ? 'Synthetic narration' : ''); if (!recorded) speak(t); return }
    if (recorded) { const a = el.current; if (a?.paused) a.play().catch(() => setStatus('Unable to start audio.')); else a?.pause() }
    else if (playing) { silence(); setPlaying(false) } else speak(t)
  }
  const stop = () => { silence(); el.current?.pause(); setTrack(null); setPlaying(false) }
  useEffect(() => { if (file) el.current?.play().catch(() => setStatus('Press play to start.')) }, [file])
  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const button = (t: Track) => {
    const on = track?.id === t.id && playing
    return <button type="button" className="btn secondary article-listen" aria-pressed={on} aria-label={`${on ? 'Pause' : 'Listen to'} ${t.title}`} onClick={() => toggle(t)}>{on ? 'Pause' : 'Listen'}</button>
  }
  return <Audio.Provider value={{ button }}>{children}
    {track && <aside className="inkwell-audio-player" aria-label="Article audio player">
      <div className="audio-player-info"><span className="eyebrow">Now listening</span><strong>{track.title}</strong><span role="status">{status}</span></div>
      {file ? <audio ref={el} controls src={`/public-assets/article-inkwell-${file}.mp3`} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setStatus('Audio could not be loaded.')} />
        : <button type="button" className="btn secondary" onClick={() => toggle(track)}>{playing ? 'Pause' : 'Resume'}</button>}
      <button type="button" className="inkwell-audio-close" aria-label="Close audio player" onClick={stop}>×</button>
    </aside>}
  </Audio.Provider>
}
