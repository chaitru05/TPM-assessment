import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHospital } from '../context/useHospital.js'
import { pendingOutcomes, outcomeBlockReason } from '../utils/adminUtils.js'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'
import OutcomeProcessingModal from './OutcomeProcessingModal'

export default function OutcomeReviewQueue({ kind = 'all' }) {
  const { patients, role, getFeverFreeDays, config } = useHospital()
  const [selected, setSelected] = useState(null)
  const pending = pendingOutcomes(patients, kind)
  const title = kind === 'discharge' ? 'Discharge recommendations' : kind === 'death' ? 'Doctor-confirmed deaths' : 'Pending patient outcomes'
  return <section className="panel care-section"><div className="panel-heading"><h2>{title}</h2><span className="field-help" role="status">{pending.length} pending</span></div>
    {pending.length ? <div className="table-scroll" role="region" aria-label={title} tabIndex={0}><table className="data-table"><caption className="sr-only">Patient outcomes awaiting administrator processing</caption><thead><tr><th scope="col">Patient</th><th scope="col">Bed</th><th scope="col">Fever-free days</th><th scope="col">Doctor update</th><th scope="col">Recommendation / confirmation date</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead><tbody>{pending.map(patient => {
      const action = patient.deathConfirmed ? 'death' : 'discharge'
      const blocked = outcomeBlockReason(patient, action, new Date(), config)
      return <tr key={patient.id}><td><Link className="patient-name" to={'/patients/' + patient.id}>{patient.fullName}</Link><div className="field-help">{patient.id}</div></td><td>{patient.bedNumber}</td><td>{action === 'death' ? 'Not applicable' : getFeverFreeDays(patient)}</td><td>{action === 'death' ? 'Death medically confirmed' : 'Discharge recommended'}</td><td>{new Date(action === 'death' ? patient.deathConfirmationDate : patient.dischargeRecommendationDate).toLocaleString()}</td><td><StatusBadge tone={blocked ? 'warning' : action === 'death' ? 'danger' : 'success'}>{blocked ? 'Review required' : action === 'death' ? 'Awaiting recording' : 'Ready for discharge'}</StatusBadge>{blocked && <p className="table-reason">{blocked}</p>}</td><td>{role === 'administrator' && <button type="button" className={action === 'death' ? 'button button-danger-outline table-action' : 'button button-primary table-action'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => setSelected({ patientId: patient.id, kind: action })}>{action === 'death' ? 'Record death' : 'Process discharge'}</button>}</td></tr>
    })}</tbody></table></div> : <EmptyState title="No pending outcomes" description={kind === 'death' ? 'Doctor-confirmed deaths awaiting recording will appear here.' : 'New doctor recommendations and confirmations will appear here.'} />}
    {selected && role === 'administrator' && <OutcomeProcessingModal key={selected.patientId + selected.kind} {...selected} onClose={() => setSelected(null)} />}
  </section>
}
