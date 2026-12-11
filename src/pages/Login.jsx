import { Link, useNavigate } from 'react-router-dom'
import { Activity, Thermometer, Stethoscope, ShieldCheck, ArrowRight } from 'lucide-react'
import { useSession } from '../context/useSession.js'
import { ROLE_LABELS } from '../utils/roleUtils.js'
import StatusBadge from '../components/StatusBadge'

const roles = [
  { role: 'nurse', icon: Thermometer, text: 'Record daily temperatures and keep patient monitoring on track.', detail: 'Temperature records · Patient monitoring' },
  { role: 'doctor', icon: Stethoscope, text: 'Review patients, complete visits and recommend discharge.', detail: 'Doctor visits · Discharge review' },
  { role: 'administrator', icon: ShieldCheck, text: 'Coordinate admissions, bed availability and patient outcomes.', detail: 'Bed management · Discharges · Analytics' },
]
export default function Login() {
  const { role: currentRole, selectRole, warning } = useSession()
  const navigate = useNavigate()
  function enter(role) {
    selectRole(role)
    navigate('/', { replace: true })
  }
  return (
    <main className="login-page">
      <div className="login-top"><Link className="login-brand" to={currentRole ? '/' : '/login'}><span className="brand-icon"><Activity size={24} aria-hidden="true" /></span>CareTrack</Link><StatusBadge>Demo mode</StatusBadge></div>
      <section className="login-content" aria-labelledby="login-title">
        <p className="eyebrow">QUARANTINE &amp; PATIENT MANAGEMENT SYSTEM</p>
        <h1 id="login-title">{currentRole ? 'Switch your workspace' : 'Better care starts with coordination.'}</h1>
        <p className="login-description">Choose your role to enter the shared care workspace. All patient data in this demo is fictional.</p>
        {warning && <div className="notice" role="alert"><p>{warning}</p></div>}
        <div className="role-grid">{roles.map(({ role, icon: Icon, text, detail }) => <button type="button" className="role-card" key={role} onClick={() => enter(role)} aria-label={'Continue as ' + ROLE_LABELS[role]}>
          <span className="role-card-top"><span className="workspace-icon"><Icon size={26} aria-hidden="true" /></span>{currentRole === role && <StatusBadge>Current role</StatusBadge>}</span>
          <span className="role-card-title">{ROLE_LABELS[role]}</span><span className="role-card-description">{text}</span><span className="role-card-detail">{detail}</span>
          <span className="workspace-link">Continue as {ROLE_LABELS[role]} <ArrowRight size={17} aria-hidden="true" /></span>
        </button>)}</div>
        {currentRole && <Link className="button button-secondary" to="/">Return to {ROLE_LABELS[currentRole].toLowerCase()} dashboard</Link>}
        <p className="demo-disclaimer"><ShieldCheck size={17} aria-hidden="true" />No password required. Role selection demonstrates workflows; it is not secure authentication.</p>
        <p className="login-preservation">Switching roles or signing out preserves your shared patient records.</p>
      </section>
      <footer className="login-footer">CareTrack · One workspace for your care team</footer>
    </main>
  )
}
