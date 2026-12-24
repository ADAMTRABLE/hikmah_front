import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import { useData, type Sheikh } from './data'

const fields: [string, string, string?][] = [
  ['contact_name', 'Contact person'], ['organization', 'Organisation'], ['contact_email', 'Email', 'email'], ['contact_phone', 'Telephone', 'tel'],
  ['event_name', 'Event title'], ['event_location', 'Venue and location'], ['event_date', 'Date', 'date'], ['start_time', 'Start time', 'time'],
  ['end_time', 'End time', 'time'], ['attendees', 'Expected participants', 'number'], ['theme', 'Topic'], ['other_guests', 'Target audience'],
]
const formats = [['lecture', 'Talk / lecture'], ['teaching', 'Teaching session'], ['workshop', 'Seminar / workshop'], ['panel', 'Panel discussion'], ['other', 'Other']]

export default function InviteForm() {
  const { data } = useData<Sheikh>('/api/v1/events/sheikhs/')
  const [params] = useSearchParams()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); e.stopPropagation()
    const form = e.currentTarget
    const v = Object.fromEntries(new FormData(form)) as Record<string, string>
    setBusy(true); setMsg('')
    try {
      await api.post('/api/v1/events/bookings/', { ...v, sheikh: v.sheikh ? Number(v.sheikh) : null, attendees: Number(v.attendees), expectations: v.additional_info, additional_info: v.additional_info })
      form.reset(); setMsg('Your invitation has been submitted.')
    } catch { setMsg('Your invitation could not be submitted. Check the fields and try again.') }
    setBusy(false)
  }
  return <form className="form" id="speaker-form" onSubmit={submit}>
    <div className="field"><label>Instructor</label><select name="sheikh" key={data.length} defaultValue={params.get('instructor') ?? ''}>
      <option value="">Any instructor</option>{data.filter(s => s.group !== 'management').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
    {fields.map(([name, label, type = 'text']) => <div className="field" key={name}><label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} min={type === 'number' ? 1 : undefined} required={name !== 'other_guests' && name !== 'organization'} /></div>)}
    <div className="field"><label>Format</label><select name="service_type" required>{formats.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
    <div className="field"><label>Notes</label><textarea name="additional_info" /></div>
    <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send invitation'}</button>
    <p className="formstatus" role="status">{msg}</p>
  </form>
}
