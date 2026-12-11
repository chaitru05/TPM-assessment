import { Link } from 'react-router-dom'
import { useHospital } from '../context/useHospital.js'
import { getTodayTemperature, temperatureBlockReason } from '../utils/nurseUtils.js'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'

export default function PatientTable({ patients, onRecord }) {
  const { role, config, hasDoctorVisitToday } = useHospital()
  const now = new Date()
  if (!patients.length) return <EmptyState title="No matching patients" description="Try another name, patient ID, room, bed or temperature filter." />
  return <div className="table-scroll" role="region" aria-label="Patient monitoring table" tabIndex={0}><table className="data-table">
    <caption className="sr-only">Admitted patients and today's temperature and doctor visit status</caption>
    <thead><tr><th scope="col">Patient ID</th><th scope="col">Patient</th><th scope="col">Age</th><th scope="col">Room / Bed</th><th scope="col">Today's temperature</th><th scope="col">Recording status</th><th scope="col">Doctor visit</th><th scope="col">Action</th></tr></thead>
    <tbody>{patients.map(patient => {
      const temperature = getTodayTemperature(patient, now)
      const blocked = temperatureBlockReason(patient, now)
      return <tr key={patient.id}>
        <td className="patient-id">{patient.id}</td><td><Link className="patient-name" to={'/patients/' + patient.id}>{patient.fullName}</Link>{patient.deathConfirmed && <div><StatusBadge tone="neutral">Death confirmed</StatusBadge></div>}</td>
        <td>{patient.age}</td><td>{patient.roomNumber} / {patient.bedNumber}</td>
        <td>{temperature ? <div className="temperature-cell"><strong>{temperature.value} °F</strong><StatusBadge tone={temperature.value >= config.feverThreshold ? 'danger' : 'success'}>{temperature.value >= config.feverThreshold ? 'Fever' : 'Normal'}</StatusBadge></div> : '—'}</td>
        <td><StatusBadge tone={temperature ? 'success' : 'warning'}>{temperature ? 'Recorded' : 'Pending'}</StatusBadge></td>
        <td><StatusBadge tone={hasDoctorVisitToday(patient) ? 'success' : 'neutral'}>{hasDoctorVisitToday(patient) ? 'Completed' : 'Pending'}</StatusBadge></td>
        <td>{role === 'nurse' && onRecord ? <button type="button" className="button button-secondary table-action" disabled={!!blocked} title={blocked ?? 'Record temperature for ' + patient.fullName} aria-label={'Record temperature for ' + patient.fullName + (blocked ? '. ' + blocked : '')} onClick={() => onRecord(patient.id)}>{temperature ? 'Recorded today' : patient.deathConfirmed ? 'Unavailable' : 'Record temperature'}</button> : <Link className="button button-secondary table-action" to={'/patients/' + patient.id}>View profile</Link>}</td>
      </tr>
    })}</tbody>
  </table></div>
}
