import { Activity, LayoutDashboard, Users, Thermometer, Stethoscope, ShieldCheck, BedDouble, ClipboardCheck, ChartNoAxesCombined, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useSession } from '../context/useSession.js'
import { NAVIGATION } from '../utils/roleUtils.js'

const icons = { dashboard: LayoutDashboard, patients: Users, temperature: Thermometer, doctor: Stethoscope, beds: BedDouble, discharge: ClipboardCheck, analytics: ChartNoAxesCombined }
export default function Sidebar({ open, onClose }) {
  const { role } = useSession()
  return (
    <aside id="main-sidebar" className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand-row">
        <Link to="/" className="brand" onClick={onClose}><span className="brand-icon"><Activity size={23} aria-hidden="true" /></span><span>CareTrack<small>CARE COORDINATION</small></span></Link>
        <button className="icon-button mobile-only sidebar-close" onClick={onClose} aria-label="Close navigation"><X size={20} /></button>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">
        {(NAVIGATION[role] ?? []).map(([to, label, icon]) => {
          const Icon = icons[icon]
          return <NavLink key={to} to={to} end={to === '/'} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={19} aria-hidden="true" /><span>{label}</span></NavLink>
        })}
      </nav>
      <div className="sidebar-note"><ShieldCheck size={20} aria-hidden="true" /><div>Built for coordinated care<p>One workspace for your care team.</p></div></div>
    </aside>
  )
}
