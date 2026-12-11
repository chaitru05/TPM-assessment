import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, Menu, UserRound, LogOut, Repeat2 } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { useSession } from '../context/useSession.js'
import { ROLE_LABELS } from '../utils/roleUtils.js'
import { localDate } from '../utils/dateUtils.js'

export default function Navbar({ menuOpen, onToggleMenu }) {
  const { role, logout } = useSession()
  const navigate = useNavigate()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  function signOut() {
    logout()
    navigate('/login', { replace: true })
  }
  return (
    <header className="navbar">
      <div className="navbar-start"><button className="icon-button mobile-only" onClick={onToggleMenu} aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="main-sidebar"><Menu size={22} /></button><span className="navbar-title">Care team workspace</span></div>
      <div className="navbar-actions">
        <span className="current-date"><CalendarDays size={16} aria-hidden="true" /><time dateTime={localDate(now)}>{now.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</time></span>
        <StatusBadge>Demo mode</StatusBadge>
        <div className="role-label"><span className="avatar"><UserRound size={18} aria-hidden="true" /></span><span><small>Current role</small>{ROLE_LABELS[role]}</span></div>
        <div className="session-buttons"><Link className="button button-secondary" to="/login"><Repeat2 size={16} aria-hidden="true" />Switch role</Link><button type="button" className="button button-secondary" onClick={signOut}><LogOut size={16} aria-hidden="true" />Log out</button></div>
      </div>
    </header>
  )
}
