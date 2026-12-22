import { useState } from 'react'
import LibraryPage from '../pages/public/Library/LibraryPage'
import Inkwell from './Inkwell'
import PageBanner from './PageBanner'

export default function LibraryTabs() {
  const [tab, setTab] = useState('inkwell')
  return <div className="pageview">
    <PageBanner eyebrow={tab === 'inkwell' ? 'Hikmah Inkwell' : 'Resource Library'} title="Library" />
    <div className="wrap billing-switch librarytabs" role="group">{[['inkwell', 'Hikmah Inkwell'], ['resources', 'Resource Library']].map(([k, l]) =>
      <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'inkwell' ? <Inkwell /> : <LibraryPage />}
  </div>
}
