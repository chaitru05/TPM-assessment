import { Users, Stethoscope, ClipboardCheck, HeartPulse } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import StatCard from '../components/StatCard'
import DoctorDirectory from '../components/DoctorDirectory'

export default function DoctorDashboard({ dischargeReview = false }) {
  const { statistics } = useHospital()
  return <>
    <div className="page-heading"><div><p className="eyebrow">DAILY CLINICAL REVIEW</p><h1>{dischargeReview ? 'Discharge review' : 'Doctor dashboard'}</h1><p>Review patient temperatures, complete routine visits and follow recovery progress.</p></div></div>
    <section className="stats-grid" aria-label="Doctor statistics"><StatCard label="Admitted patients" value={statistics.activePatients} icon={<Users size={20} />} description="Currently admitted" /><StatCard label="Ready for review" value={statistics.readyForReview} icon={<Stethoscope size={20} />} description="Temperature recorded, visit pending" /><StatCard label="Completed visits today" value={statistics.visitsToday} icon={<ClipboardCheck size={20} />} description="Recorded on the local date" /><StatCard label="Discharge eligible" value={statistics.dischargeEligible} icon={<HeartPulse size={20} />} description="Meets the prototype criterion" /></section>
    <div className="notice"><p>Routine visits require today’s temperature. This workflow must not delay urgent clinical care.</p></div>
    <DoctorDirectory key={dischargeReview ? 'discharge' : 'visits'} initialFilter={dischargeReview ? 'eligible' : 'all'} />
  </>
}
