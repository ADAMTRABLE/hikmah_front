import { Outlet, useLocation } from 'react-router-dom'
import PageBanner from './PageBanner'

export default function LegacyShell() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/courses')) return <Outlet />
  const title = pathname.startsWith('/my') ? 'My Learning' : pathname.startsWith('/assessments') ? 'Assessment' : pathname.startsWith('/payment') ? 'Payment' : 'Course'
  return <><PageBanner eyebrow="Hikmah Academy" title={title} /><Outlet /></>
}
