import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import AdmissionModal from './AdmissionModal'

export default function AdmissionControl() {
  const { role, statistics } = useHospital()
  const [open, setOpen] = useState(false)
  if (role !== 'administrator') return null
  const full = statistics.availableBeds === 0 || statistics.activePatients >= statistics.capacity
  return <div className="admission-control"><button type="button" className="button button-primary" disabled={full} onClick={() => setOpen(true)} aria-describedby="admission-capacity"><UserPlus size={18} aria-hidden="true" />Admit patient</button><p id="admission-capacity" className={full ? 'capacity-notice' : 'field-help'}>{full ? 'Facility is at full capacity. No beds are currently available.' : statistics.availableBeds + ' beds available for admission.'}</p>{open && <AdmissionModal onClose={() => setOpen(false)} />}</div>
}
