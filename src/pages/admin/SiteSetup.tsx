import { useEffect, useState, type FormEvent } from 'react'
import api from '../../services/api'
import ResourceManager from './shared/ResourceManager'
import styles from './shared/admin.module.css'

interface Row { id: number; text: string; link: string; starts_on: string | null; ends_on: string | null; is_active: boolean }

export default function SiteSetup() {
  const [setup, setSetup] = useState<Record<string, string> | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { api.get('/api/v1/site/').then(r => setSetup(r.data)).catch(() => setMsg('Could not load the setup.')) }, [])
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const body = new FormData(e.currentTarget)
    if (!(body.get('signature') as File).size) body.delete('signature')
    try { setSetup((await api.patch('/api/v1/site/', body, { headers: { 'Content-Type': 'multipart/form-data' } })).data); setMsg('Saved.') }
    catch { setMsg('Could not save. Check the video link and the signature image.') }
  }
  const field = (name: string, label: string, type = 'text') => <div className="field"><label htmlFor={name}>{label}</label>
    <input id={name} name={name} type={type} defaultValue={setup?.[name] ?? ''} /></div>
  return <>
    <div className={styles.page}>
      {setup && <form className="form" onSubmit={save}>
        <h3>Website setup</h3>
        {field('intro_video_url', 'Introduction video link (home page)', 'url')}
        {field('signatory_name', 'Name printed on certificates')}
        {field('signatory_title', 'Their title')}
        {setup.signature && <img src={setup.signature} alt="Current signature" style={{ maxHeight: 80 }} />}
        <div className="field"><label htmlFor="signature">Signature image</label><input id="signature" name="signature" type="file" accept="image/*" /></div>
        <button className="btn">Save</button>
      </form>}
      <p role="status">{msg}</p>
    </div>
    <ResourceManager<Row> title="Announcements" description="These move across the top of every page."
      listUrl="/api/v1/announcements/?all=1" createUrl="/api/v1/announcements/" getDetailUrl={id => `/api/v1/announcements/${id}/`}
      columns={[{ key: 'text', label: 'Announcement' }, { key: 'ends_on', label: 'Ends' }, { key: 'is_active', label: 'Shown', render: r => r.is_active ? 'Yes' : 'No' }]}
      fields={[
        { name: 'text', label: 'Text', type: 'text', required: true, fullWidth: true },
        { name: 'link', label: 'Link (optional, e.g. /events)', type: 'text', fullWidth: true },
        { name: 'starts_on', label: 'Start date', type: 'date' },
        { name: 'ends_on', label: 'End date', type: 'date' },
        { name: 'is_active', label: 'Show it', type: 'checkbox', defaultValue: true },
      ]}
      searchableKeys={['text']} createLabel="Add Announcement"
      transformBeforeSubmit={v => ({ ...v, starts_on: v.starts_on || null, ends_on: v.ends_on || null })} />
  </>
}
