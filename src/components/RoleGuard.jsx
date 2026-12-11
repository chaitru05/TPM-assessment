import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useSession } from '../context/useSession.js'
import { canAccess, ROLE_LABELS } from '../utils/roleUtils.js'
import EmptyState from './EmptyState'

export default function RoleGuard({ checkPermission = false }) {
  const { role } = useSession()
  const { pathname } = useLocation()
  if (!role) return <Navigate to="/login" replace />
  if (checkPermission && !canAccess(role, pathname)) {
    return <section className="panel"><EmptyState icon={<ShieldAlert size={30} aria-hidden="true" />} title="Access restricted" description={ROLE_LABELS[role] + ' access does not include this workspace. Return to your dashboard or switch your demo role.'}><div className="session-buttons"><Link className="button button-primary" to="/">Back to dashboard</Link><Link className="button button-secondary" to="/login">Switch role</Link></div></EmptyState></section>
  }
  return <Outlet />
}
