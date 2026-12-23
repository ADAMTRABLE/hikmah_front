import { useEffect, useState, type FormEvent } from 'react'
import api from '../../services/api'
import styles from './shared/admin.module.css'

interface Item { id: number; status: string; reason: string; name: string; email: string; hikmah_email: string | null }
const url = '/api/v1/auth/hikmah-email/requests/'

export default function EmailRequests() {
  const [items, setItems] = useState<Item[]>([])
  const [msg, setMsg] = useState('')
  const load = () => api.get(url).then(r => setItems(r.data)).catch(() => setMsg('Could not load applications.'))
  useEffect(() => { load() }, [])
  const decide = async (id: number, action: string, email?: string) => {
    try {
      const { data } = await api.post(`${url}${id}/`, { action, email })
      setMsg(data.link_sent ? 'Saved.' : 'Saved, but the password email failed. Ask the person to use Forgot password.')
      load()
    } catch (err) {
      setMsg((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Could not save.')
    }
  }
  const approve = (e: FormEvent<HTMLFormElement>, id: number) => {
    e.preventDefault()
    decide(id, 'approve', String(new FormData(e.currentTarget).get('email')))
  }
  return <div className={styles.page}>
    <div className={styles.pageHeader}><div><h1>Email requests</h1><p>Create the mailbox in Namecheap first, then approve with its address.</p></div></div>
    <p role="status">{msg}</p>
    <div className={styles.tableWrap}><table className={styles.table}>
      <thead><tr><th>Applicant</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{items.map(i => <tr key={i.id}>
        <td>{i.name}<br />{i.email}</td><td>{i.reason}</td><td>{i.status}{i.status === 'approved' && <><br />{i.hikmah_email}</>}</td>
        <td>{i.status === 'pending' && <form className={styles.rowActions} onSubmit={e => approve(e, i.id)}>
          <input name="email" type="email" placeholder="name@hikmahsociety.org" aria-label="Assigned address" required />
          <button className={styles.btnPrimary}>Approve</button>
          <button type="button" className={styles.btnDanger} onClick={() => decide(i.id, 'reject')}>Reject</button></form>}
          {i.status === 'approved' && <button className={styles.btnDanger} onClick={() => decide(i.id, 'revoke')}>Revoke</button>}</td>
      </tr>)}</tbody>
    </table></div>
  </div>
}
