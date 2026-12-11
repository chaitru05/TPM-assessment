import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BedDouble, ClipboardCheck } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import { getBedView, formatRate } from '../utils/facilityUtils.js'
import StatCard from '../components/StatCard'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'

const labels = { available: 'Available', occupied: 'Occupied', pending: 'Pending discharge' }
export default function BedManagement() {
  const { patients, beds, statistics, role, isDischargeEligible } = useHospital()
  const [selectedNumber, setSelectedNumber] = useState(null)
  const view = getBedView(patients, beds)
  const selected = view.find(bed => bed.number === selectedNumber)
  const pending = view.filter(bed => bed.status === 'pending').length
  return <>
    <div className="page-heading"><div><p className="eyebrow">FACILITY CAPACITY</p><h1>Bed management</h1><p>All {beds.length} numbered beds. Select a bed to view its current allocation.</p></div><Link className="button button-secondary" to="/patients">Manage admissions</Link></div>
    <section className="stats-grid" aria-label="Bed statistics"><StatCard label="Occupied beds" value={statistics.occupiedBeds} description={'Of ' + statistics.capacity + ' total beds'} icon={<BedDouble size={20} />} /><StatCard label="Available beds" value={statistics.availableBeds} description="Ready for admission" icon={<BedDouble size={20} />} /><StatCard label="Pending discharge" value={pending} description="Included in occupied beds" icon={<ClipboardCheck size={20} />} /><StatCard label="Occupancy rate" value={formatRate(statistics.occupancyRate)} description="Occupied beds / total capacity" icon={<BedDouble size={20} />} /></section>
    <section className="panel bed-panel"><div className="panel-heading"><h2>Bed allocation</h2><div className="bed-legend">{Object.entries(labels).map(([status, label]) => <span key={status}><span className={'legend-dot bed-' + status} aria-hidden="true" />{label}</span>)}</div></div><p className="chart-note">Pending discharge beds remain occupied until an administrator processes the outcome. Eligibility is rechecked before discharge.</p><div className="bed-grid">{view.map(bed => <button type="button" key={bed.number} className={'bed-tile bed-' + bed.status} onClick={() => setSelectedNumber(bed.number)} aria-label={'Bed ' + bed.number + ', room ' + bed.roomNumber + ', ' + labels[bed.status]}><BedDouble size={23} aria-hidden="true" /><strong>Bed {String(bed.number).padStart(2, '0')}</strong><span>Room {bed.roomNumber}</span><span className="bed-status">{labels[bed.status]}</span></button>)}</div></section>
    {selected && role === 'administrator' && <Modal title={'Bed ' + selected.number + ' · Room ' + selected.roomNumber} onClose={() => setSelectedNumber(null)}>
      <StatusBadge tone={selected.status === 'available' ? 'success' : selected.status === 'pending' ? 'warning' : 'danger'}>{labels[selected.status]}</StatusBadge>
      {selected.patient ? <div className="bed-detail"><h3>{selected.patient.fullName}</h3><p className="patient-long-id">{selected.patient.id}</p><dl className="patient-details"><div><dt>Age</dt><dd>{selected.patient.age}</dd></div><div><dt>Admission date</dt><dd>{selected.patient.admissionDate}</dd></div></dl>
        {selected.patient.deathConfirmed && <p className="death-notice">Death confirmed. The bed remains occupied until the administrator records the outcome.</p>}
        {selected.status === 'pending' && <p>{isDischargeEligible(selected.patient) ? 'Discharge recommended; awaiting processing.' : 'Discharge recommended, but eligibility has changed. Review is required.'}</p>}
        <div className="modal-actions"><Link className="button button-secondary" to={'/patients/' + selected.patient.id}>View patient profile</Link>{(selected.patient.dischargeRecommended || selected.patient.deathConfirmed) && <Link className="button button-primary" to="/discharges">Review outcome</Link>}</div>
      </div> : <div className="bed-detail"><p>This bed is available for a new admission.</p><Link className="button button-primary" to="/patients">Go to admissions</Link></div>}
    </Modal>}
  </>
}
