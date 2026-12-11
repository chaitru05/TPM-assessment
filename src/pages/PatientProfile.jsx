import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import { temperatureBlockReason, getTodayTemperature } from '../utils/nurseUtils.js'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import TemperatureModal from '../components/TemperatureModal'
const PatientCareDetails = lazy(() => import('../components/PatientCareDetails'))

export default function PatientProfile() {
  const { patientId } = useParams()
  const { patients, role, config, hasDoctorVisitToday } = useHospital()
  const [recording, setRecording] = useState(false)
  const patient = patients.find(item => item.id === patientId)
  if (!patient) return <section className="panel"><EmptyState title="Patient not found" description="This patient ID does not match a saved record."><Link className="button button-primary" to="/patients">Back to patients</Link></EmptyState></section>
  const blocked = temperatureBlockReason(patient)
  const today = getTodayTemperature(patient)
  const history = [...patient.temperatureRecords].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  return <>
    <Link className="back-link" to="/patients"><ArrowLeft size={16} aria-hidden="true" />Back to patients</Link>
    <div className="page-heading"><div><p className="eyebrow">PATIENT PROFILE</p><h1>{patient.fullName}</h1><p>{patient.id} · Fictional demo patient</p></div><StatusBadge tone={patient.status === 'admitted' ? 'info' : 'neutral'}>{patient.status === 'discharged' ? 'Recovered' : patient.status === 'deceased' ? 'Deceased' : patient.deathConfirmed ? 'Death confirmed · awaiting recording' : 'Admitted'}</StatusBadge></div>
    {patient.finalOutcome && <section className="panel outcome-summary" aria-label="Final patient outcome"><h2>{patient.finalOutcome === "recovered" ? "Recovered and discharged" : "Deceased outcome recorded"}</h2><p>Outcome recorded: {new Date(patient.outcomeDate).toLocaleString()}</p>{patient.dischargeDate && <p>Discharge date: {new Date(patient.dischargeDate).toLocaleString()}</p>}<p>This patient no longer occupies a bed.</p></section>}
    <section className="panel profile-panel" aria-label="Patient information"><dl className="patient-details"><div><dt>Age</dt><dd>{patient.age} years</dd></div><div><dt>Gender</dt><dd>{patient.gender}</dd></div><div><dt>Room / Bed</dt><dd>{patient.bedNumber === null ? 'No occupied bed' : patient.roomNumber + ' / ' + patient.bedNumber}</dd></div><div><dt>Admission date</dt><dd>{patient.admissionDate}</dd></div><div><dt>Today's temperature</dt><dd>{today ? today.value + ' °F' : 'Not recorded'}</dd></div><div><dt>Doctor visit today</dt><dd>{patient.status !== 'admitted' || patient.deathConfirmed ? 'Not applicable' : hasDoctorVisitToday(patient) ? 'Completed' : 'Pending'}</dd></div></dl>
      {role === 'nurse' && <div className="profile-action"><button type="button" className="button button-primary" disabled={!!blocked} onClick={() => setRecording(true)}>Record temperature</button>{blocked && <p className="field-help">{blocked}</p>}</div>}
    </section>
    <Suspense fallback={<p role="status">Loading care details...</p>}><PatientCareDetails key={patient.id} patient={patient} /></Suspense>
    <section className="panel"><div className="panel-heading"><h2>Temperature history</h2><span className="field-help">{history.length} readings · Local time</span></div>
      {history.length ? <div className="table-scroll" role="region" aria-label="Temperature history" tabIndex={0}><table className="data-table"><caption className="sr-only">Temperature readings, newest first</caption><thead><tr><th scope="col">Date and time</th><th scope="col">Temperature</th><th scope="col">Status</th></tr></thead><tbody>{history.map(record => <tr key={record.id}><td><time dateTime={record.timestamp}>{new Date(record.timestamp).toLocaleString()}</time></td><td>{record.value} °F</td><td><StatusBadge tone={record.value >= config.feverThreshold ? 'danger' : 'success'}>{record.value >= config.feverThreshold ? 'Fever' : 'Normal'}</StatusBadge></td></tr>)}</tbody></table></div> : <EmptyState title="No temperature readings yet" description="Recorded temperatures will appear here with their date and time." />}
    </section>
    {recording && role === 'nurse' && <TemperatureModal key={patient.id} patientId={patient.id} onClose={() => setRecording(false)} />}
  </>
}
