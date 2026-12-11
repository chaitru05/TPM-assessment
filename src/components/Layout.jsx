import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useSession } from '../context/useSession.js'
import { useHospital } from '../context/useHospital.js'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

function LayoutContent() {
  const { warning } = useSession()
  const { storageWarning } = useHospital()
  const { pathname } = useLocation()
  const [menuPath, setMenuPath] = useState(null)
  const open = menuPath === pathname
  function closeMenu() {
    setMenuPath(null)
    if (window.matchMedia('(max-width: 760px)').matches) document.querySelector('[aria-controls="main-sidebar"]')?.focus()
  }
  useEffect(() => {
    if (!open || !window.matchMedia('(max-width: 760px)').matches) return
    const toggle = document.querySelector('[aria-controls="main-sidebar"]')
    document.querySelector('#main-sidebar a')?.focus()
    function escape(event) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setMenuPath(null)
        toggle?.focus()
      }
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open])
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Sidebar open={open} onClose={closeMenu} />
    <div className="app-body">
      <Navbar menuOpen={open} onToggleMenu={() => setMenuPath(open ? null : pathname)} />
      <main id="main-content" className="main-content" key={pathname} tabIndex={-1}>
        {warning && <div className="notice" role="alert"><p>{warning}</p></div>}
        {storageWarning && <div className="notice" role="alert"><p>{storageWarning}</p></div>}
        <Outlet />
      </main>
      <footer className="app-footer">CareTrack <span>Quarantine &amp; Patient Management System</span></footer>
    </div>
  </div>
}

export default function Layout() {
  const { pathname } = useLocation()
  return <LayoutContent key={pathname} />
}