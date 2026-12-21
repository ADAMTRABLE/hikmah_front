import { useState } from 'react'
import LibraryPage from '../pages/public/Library/LibraryPage'
import Library from './pages/Library'

export default function LibraryTabs() {
  const [tab, setTab] = useState('inkwell')
  return <>
    <div className="wrap billing-switch" role="group">{[['inkwell', 'Hikmah Inkwell'], ['resources', 'Resource Library']].map(([k, l]) =>
      <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'inkwell' ? <Library /> : <div className="legacy"><LibraryPage /></div>}
  </>
}
