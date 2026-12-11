import { Users, Thermometer, ClipboardCheck, HeartPulse } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import StatCard from '../components/StatCard'
import PatientDirectory from '../components/PatientDirectory'

export default function NurseDashboard() {
  const { statistics } = useHospital()
  return <>
    <div className="page-heading"><div><p className="eyebrow">DAILY PATIENT MONITORING</p><h1>Nurse dashboard</h1><p>Record temperatures and coordinate today's patient care.</p></div></div>
    <section className="stats-grid" aria-label="Nurse statistics">
      <StatCard label="Admitted patients" value={statistics.activePatients} icon={<Users size={20} />} description="Currently admitted" />
      <StatCard label="Temperatures recorded today" value={statistics.temperaturesToday} icon={<Thermometer size={20} />} description="Recorded on the local date" />
      <StatCard label="Pending temperatures" value={statistics.pendingTemperatures} icon={<ClipboardCheck size={20} />} description="No reading recorded today" />
      <StatCard label="Patients with fever today" value={statistics.feverToday} icon={<HeartPulse size={20} />} description="At or above the fever threshold" />
    </section>
    <PatientDirectory />
  </>
}
