import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'

interface Cert { number: string; name: string; course: string; issued: string; signatory_name: string; signatory_title: string; signature: string | null }

export default function CertificatePage() {
  const { number } = useParams()
  const [c, setC] = useState<Cert | null>(null)
  const [msg, setMsg] = useState('Loading…')
  useEffect(() => { api.get(`/api/v1/certificates/${number}/`).then(r => setC(r.data)).catch(() => setMsg('No certificate has this number.')) }, [number])
  if (!c) return <section className="section"><div className="wrap empty-state">{msg}</div></section>
  return <section className="section"><div className="wrap">
    <article className="certificate">
      <img src="/portal/img0.png" alt="" className="certificate-emblem" />
      <div className="eyebrow">Hikmah Academy</div><h1>Certificate of Completion</h1>
      <p>This certifies that</p><h2>{c.name}</h2><p>has completed the course</p><h3>{c.course}</h3>
      {c.signature && <img src={c.signature} alt="Signature" className="certificate-signature" />}
      <p><strong>{c.signatory_name}</strong><br />{c.signatory_title}</p>
      <p className="article-byline">Issued {new Date(c.issued).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · Verification number {c.number}<br />Verify at {window.location.href}</p>
    </article>
    <button className="btn no-print" type="button" onClick={() => window.print()}>Print or save as PDF</button>
  </div></section>
}
