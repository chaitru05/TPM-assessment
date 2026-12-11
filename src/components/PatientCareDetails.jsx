import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useHospital } from '../context/useHospital.js'
import { visitBlockReason, dischargeReason, temperatureChartData } from '../utils/doctorUtils.js'
import { isActive } from '../utils/patientUtils.js'
import DoctorActionModal from './DoctorActionModal'
import EmptyState from './EmptyState'
import StatusBadge from './StatusBadge'

export default function PatientCareDetails({ patient }) {
  const { role, config, getFeverFreeDays, isDischargeEligible } = useHospital()
  const [action, setAction] = useState(null)
  const days = getFeverFreeDays(patient)
  const eligible = isDischargeEligible(patient)
  const reason = dischargeReason(patient, new Date(), config)
  const visitReason = visitBlockReason(patient)
  const visits = [...patient.doctorVisitRecords].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const notes = [...patient.medicalNotes].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const chart = temperatureChartData(patient)
  return <>
    <section className="panel care-section"><div className="panel-heading"><h2>Recovery progress</h2><StatusBadge tone={eligible ? 'success' : 'neutral'}>{eligible ? 'Discharge eligible' : 'Not eligible'}</StatusBadge></div><div className="care-section-body">
      <label className="field-label" htmlFor={'recovery-' + patient.id}>{days} full consecutive fever-free days · {config.requiredFeverFreeDays} required</label><progress id={'recovery-' + patient.id} className="recovery-progress" value={Math.min(days, config.requiredFeverFreeDays)} max={config.requiredFeverFreeDays} />
      <p>{reason || 'The completed-day streak and latest reading meet the prototype discharge criterion.'}</p>
      <p className="field-help">Today and the partial admission day do not count. Missing readings break the streak. Daily readings are only a prototype proxy for clinical verification of full fever-free days.</p>
      {patient.dischargeRecommended && <p className="recommendation-note">Discharge recommended on {new Date(patient.dischargeRecommendationDate).toLocaleString()}.{isActive(patient) ? " Awaiting administrator processing; eligibility will be checked again." : " This recommendation has been processed."}</p>}
      {patient.deathConfirmed && <p className="death-notice">Death medically confirmed on {new Date(patient.deathConfirmationDate).toLocaleString()}.{isActive(patient) ? ' Awaiting administrator recording; the bed remains occupied.' : ' The final outcome has been recorded.'}</p>}
      {role === 'doctor' && <><div className="profile-action"><button type="button" className="button button-primary" disabled={!!visitReason} onClick={() => setAction('visit')}>Complete routine visit</button><button type="button" className="button button-secondary" disabled={!eligible || patient.dischargeRecommended} onClick={() => setAction('discharge')}>{patient.dischargeRecommended ? 'Discharge recommended' : 'Recommend discharge'}</button></div>{visitReason && <p className="field-help">{visitReason}</p>}<p className="field-help">Routine visit prerequisites must not delay urgent clinical care.</p>
        {isActive(patient) && !patient.deathConfirmed && <div className="death-action"><span className="field-help">Medically verified outcomes</span><button type="button" className="button button-danger-outline" onClick={() => setAction('death')}>Confirm death</button></div>}
      </>}
    </div></section>
    <section className="panel care-section"><div className="panel-heading"><h2>Temperature chart</h2><span className="field-help">°F · Local time</span></div>
      {patient.temperatureRecords.length ? <div className="care-section-body"><div className="temperature-chart" role="img" aria-label="Temperature readings over time. Exact readings are in the temperature history table below.">
        <ResponsiveContainer width="100%" height="100%"><LineChart data={chart} margin={{ top: 15, right: 30, left: 0, bottom: 10 }} accessibilityLayer><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="timestamp" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={value => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} minTickGap={35} /><YAxis domain={['dataMin - 1', 'dataMax + 1']} unit="°F" width={65} /><Tooltip labelFormatter={value => new Date(value).toLocaleString()} formatter={value => [value + ' °F', 'Temperature']} /><ReferenceLine y={config.feverThreshold} stroke="#DC2626" strokeDasharray="4 4" ifOverflow="extendDomain" /><Line dataKey="value" name="Temperature" type="linear" stroke="#2563EB" strokeWidth={2} dot={{ r: 4 }} connectNulls={false} isAnimationActive={false} /></LineChart></ResponsiveContainer>
      </div><p className="field-help">Dashed red line: fever threshold ({config.feverThreshold} °F). Line gaps indicate missing calendar days; no readings are invented.</p></div> : <EmptyState title="No readings to chart" description="Recorded temperatures will appear here." />}
    </section>
    <section className="panel care-section"><div className="panel-heading"><h2>Previous doctor visits</h2><span className="field-help">{visits.length} visits</span></div>{visits.length ? <div className="table-scroll" role="region" aria-label="Doctor visit history" tabIndex={0}><table className="data-table"><caption className="sr-only">Completed doctor visits, newest first</caption><thead><tr><th scope="col">Date and time</th><th scope="col">Medical observations</th></tr></thead><tbody>{visits.map(visit => <tr key={visit.id}><td><time dateTime={visit.timestamp}>{new Date(visit.timestamp).toLocaleString()}</time></td><td className="medical-text">{visit.observations || 'No observations entered.'}</td></tr>)}</tbody></table></div> : <EmptyState title="No completed visits" description="Completed routine visits will appear here." />}</section>
    <section className="panel care-section"><div className="panel-heading"><h2>Medical notes</h2></div>{notes.length ? <ul className="medical-notes">{notes.map(note => <li key={note.id}><time className="field-help" dateTime={note.timestamp}>{new Date(note.timestamp).toLocaleString()}</time><p className="medical-text">{note.text}</p></li>)}</ul> : <EmptyState title="No medical notes yet" description="Observations entered during doctor visits are saved here." />}</section>
    {action && role === 'doctor' && <DoctorActionModal key={patient.id + action} patientId={patient.id} action={action} onClose={() => setAction(null)} />}
  </>
}
