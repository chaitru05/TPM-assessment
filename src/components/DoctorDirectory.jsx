import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHospital } from '../context/useHospital.js'
import { filterDoctorPatients, visitBlockReason, dischargeReason } from '../utils/doctorUtils.js'
import { getLatestTemperature } from '../utils/patientUtils.js'
import EmptyState from './EmptyState'
import StatusBadge from './StatusBadge'
import DoctorActionModal from './DoctorActionModal'

export default function DoctorDirectory({ initialFilter = 'all' }) {
  const { patients, config, hasTemperatureToday, hasDoctorVisitToday, getFeverFreeDays, isDischargeEligible } = useHospital()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(initialFilter)
  const [dialog, setDialog] = useState(null)
  const filtered = filterDoctorPatients(patients, search, filter, new Date(), config)
  return <>
    <section className="panel">
      <div className="panel-heading"><h2>Patient reviews</h2><span className="field-help" role="status">{filtered.length} patients</span></div>
      <div className="table-toolbar"><div className="search-field"><label className="field-label" htmlFor="doctor-search">Search patients</label><input id="doctor-search" className="input" type="search" placeholder="Name, patient ID, room or bed" value={search} onChange={event => setSearch(event.target.value)} /></div><div className="filter-field"><label className="field-label" htmlFor="doctor-filter">Review status</label><select id="doctor-filter" className="select" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All patients</option><option value="ready">Ready for review</option><option value="awaiting">Awaiting temperature</option><option value="completed">Visit completed</option><option value="eligible">Discharge eligible</option><option value="recommended">Discharge recommended</option></select></div>{(search || filter !== 'all') && <button className="button button-secondary" type="button" onClick={() => { setSearch(''); setFilter('all') }}>Clear filters</button>}</div>
      {filtered.length ? <div className="table-scroll" role="region" aria-label="Doctor patient review table" tabIndex={0}><table className="data-table"><caption className="sr-only">Daily doctor review status and discharge eligibility</caption><thead><tr><th scope="col">Patient</th><th scope="col">Room / Bed</th><th scope="col">Latest temperature</th><th scope="col">Today's temperature</th><th scope="col">Today's visit</th><th scope="col">Full fever-free days</th><th scope="col">Discharge eligibility</th><th scope="col">Actions</th></tr></thead><tbody>{filtered.map(patient => {
        const latest = getLatestTemperature(patient)
        const visitReason = visitBlockReason(patient)
        const eligibilityReason = dischargeReason(patient, new Date(), config)
        const eligible = isDischargeEligible(patient)
        return <tr key={patient.id}><td><Link className="patient-name" to={'/patients/' + patient.id}>{patient.fullName}</Link><div className="field-help">{patient.id}</div>{patient.deathConfirmed && <StatusBadge tone="danger">Death confirmed</StatusBadge>}</td><td>{patient.roomNumber} / {patient.bedNumber}</td><td>{latest ? <><strong>{latest.value} °F</strong><div className="field-help">{new Date(latest.timestamp).toLocaleString()}</div></> : 'No readings'}</td><td><StatusBadge tone={hasTemperatureToday(patient) ? 'success' : 'warning'}>{hasTemperatureToday(patient) ? 'Recorded' : 'Pending'}</StatusBadge></td><td><StatusBadge tone={hasDoctorVisitToday(patient) ? 'success' : 'neutral'}>{hasDoctorVisitToday(patient) ? 'Completed' : 'Pending'}</StatusBadge></td><td>{getFeverFreeDays(patient)}</td><td><StatusBadge tone={eligible ? 'success' : 'warning'}>{eligible ? 'Eligible' : 'Not eligible'}</StatusBadge>{patient.dischargeRecommended && <div><StatusBadge>Recommended</StatusBadge></div>}<p className="table-reason">{eligibilityReason}</p></td><td><div className="doctor-table-actions"><Link to={'/patients/' + patient.id}>View profile</Link><button type="button" className="button button-secondary table-action" disabled={!!visitReason} title={visitReason ?? 'Complete routine visit'} onClick={() => setDialog({ patientId: patient.id, action: 'visit' })}>Complete visit</button><button type="button" className="button button-secondary table-action" disabled={!eligible || patient.dischargeRecommended} title={eligibilityReason || (patient.dischargeRecommended ? 'Already recommended' : 'Recommend discharge')} onClick={() => setDialog({ patientId: patient.id, action: 'discharge' })}>Recommend discharge</button><span className="table-reason">{visitReason}</span></div></td></tr>
      })}</tbody></table></div> : <EmptyState title="No matching patients" description="Try another search or review status filter." />}
    </section>
    {dialog && <DoctorActionModal key={dialog.patientId + dialog.action} {...dialog} onClose={() => setDialog(null)} />}
  </>
}
