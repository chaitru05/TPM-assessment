import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHospital } from '../context/useHospital.js'
import { filterAdminPatients } from '../utils/adminUtils.js'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'

export default function AdminPatientDirectory() {
  const { patients } = useHospital()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('active')
  const filtered = filterAdminPatients(patients, search, status)
  return <section className="panel">
    <div className="panel-heading"><h2>Patient directory</h2><span className="field-help" role="status">{filtered.length} patients</span></div>
    <div className="table-toolbar"><div className="search-field"><label className="field-label" htmlFor="admin-search">Search patients</label><input id="admin-search" className="input" type="search" placeholder="Name, patient ID, room or bed" value={search} onChange={event => setSearch(event.target.value)} /></div><div className="filter-field"><label className="field-label" htmlFor="admin-status">Patient status</label><select id="admin-status" className="select" value={status} onChange={event => setStatus(event.target.value)}><option value="active">Active</option><option value="recovered">Recovered</option><option value="deceased">Deceased</option><option value="all">All patients</option></select></div>{(search || status !== 'active') && <button type="button" className="button button-secondary" onClick={() => { setSearch(''); setStatus('active') }}>Clear filters</button>}</div>
    {filtered.length ? <div className="table-scroll" role="region" aria-label="Administrator patient directory" tabIndex={0}><table className="data-table"><caption className="sr-only">Patient admissions and final outcomes</caption><thead><tr><th scope="col">Patient</th><th scope="col">Age / Gender</th><th scope="col">Room / Bed</th><th scope="col">Admission date</th><th scope="col">Status</th><th scope="col">Outcome date</th><th scope="col">Action</th></tr></thead><tbody>{filtered.map(patient => <tr key={patient.id}><td><Link className="patient-name" to={'/patients/' + patient.id}>{patient.fullName}</Link><div className="field-help patient-long-id">{patient.id}</div></td><td>{patient.age} / {patient.gender}</td><td>{patient.bedNumber === null ? 'No occupied bed' : patient.roomNumber + ' / ' + patient.bedNumber}</td><td>{patient.admissionDate}</td><td><StatusBadge tone={patient.status === 'discharged' ? 'success' : patient.status === 'deceased' ? 'neutral' : 'info'}>{patient.status === 'discharged' ? 'Recovered' : patient.status === 'deceased' ? 'Deceased' : 'Active'}</StatusBadge>{patient.status === 'admitted' && patient.deathConfirmed && <div className="field-help">Death confirmed — awaiting recording</div>}{patient.status === 'admitted' && patient.dischargeRecommended && <div className="field-help">Discharge recommended</div>}</td><td>{patient.outcomeDate ? new Date(patient.outcomeDate).toLocaleString() : 'Not finalized'}</td><td><Link className="button button-secondary table-action" to={'/patients/' + patient.id}>View profile</Link></td></tr>)}</tbody></table></div> : <EmptyState title="No matching patients" description="Try a different status or search term." />}
  </section>
}
