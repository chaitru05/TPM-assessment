import ResetDemoData from '../components/ResetDemoData'
import { Link } from 'react-router-dom'
import { BedDouble, ClipboardCheck, HeartPulse, Users } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import StatCard from '../components/StatCard'
import AdmissionControl from '../components/AdmissionControl'
import OutcomeReviewQueue from '../components/OutcomeReviewQueue'

export default function AdminDashboard() {
  const { statistics } = useHospital()
  const cards = [['Total bed capacity', 'capacity', BedDouble], ['Occupied beds', 'occupiedBeds', BedDouble], ['Available beds', 'availableBeds', BedDouble], ['Pending discharge requests', 'pendingDischarges', ClipboardCheck], ['Recovered patients', 'recovered', HeartPulse], ['Deceased patients', 'deceased', Users]]
  return <>
    <div className="page-heading"><div><p className="eyebrow">FACILITY ADMINISTRATION</p><h1>Administrator dashboard</h1><p>Coordinate admissions, capacity and confirmed patient outcomes.</p></div><Link className="button button-secondary" to="/patients">Patient directory</Link></div>
    <section className="stats-grid" aria-label="Administrator statistics">{cards.map(([label, key, Icon]) => <StatCard key={key} label={label} value={statistics[key]} icon={<Icon size={20} />} description={key === 'recovered' || key === 'deceased' ? 'All finalized outcomes' : 'From shared patient records'} />)}</section>
    <AdmissionControl />
    <OutcomeReviewQueue />
    <div className="role-shortcuts"><Link className="button button-secondary" to="/discharges">Discharge and outcome management</Link><Link className="button button-secondary" to="/beds">Bed management</Link><Link className="button button-secondary" to="/analytics">Analytics</Link></div>
    <ResetDemoData />
  </>
}
