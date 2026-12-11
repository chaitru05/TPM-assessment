import { useState } from 'react'
import toast from 'react-hot-toast'
import { useHospital } from '../context/useHospital.js'
import { visitBlockReason, dischargeReason } from '../utils/doctorUtils.js'
import { isActive } from '../utils/patientUtils.js'
import Modal from './Modal'

export default function DoctorActionModal({ patientId, action, onClose }) {
  const { patients, completeDoctorVisit, recommendDischarge, confirmDeath, config } = useHospital()
  const [observations, setObservations] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const patient = patients.find(item => item.id === patientId)
  const titles = { visit: 'Complete routine visit', discharge: 'Recommend discharge', death: 'Confirm medically verified death' }
  let blocked = patient ? null : 'Patient not found.'
  if (patient && action === 'visit') blocked = visitBlockReason(patient)
  if (patient && action === 'discharge') blocked = dischargeReason(patient, new Date(), config) || (patient.dischargeRecommended ? 'Discharge is already recommended.' : null)
  if (patient && action === 'death' && (!isActive(patient) || patient.deathConfirmed)) blocked = 'Death confirmation is unavailable for this patient.'
  function submit(event) {
    event.preventDefault()
    if (blocked || (action === 'death' && !confirmed)) return
    try {
      if (action === 'visit') completeDoctorVisit(patientId, observations)
      else if (action === 'discharge') recommendDischarge(patientId)
      else confirmDeath(patientId)
      toast.success(action === 'visit' ? 'Doctor visit completed.' : action === 'discharge' ? 'Discharge recommendation sent to the administrator.' : 'Death confirmation sent to the administrator for recording.')
      onClose()
    } catch (failure) {
      setError(failure.message)
      toast.error(failure.message)
    }
  }
  return <Modal title={titles[action]} onClose={onClose}>
    {patient && <div className="patient-summary"><strong>{patient.fullName}</strong><p>{patient.id} · Room {patient.roomNumber ?? '—'} · Bed {patient.bedNumber ?? '—'}</p></div>}
    <form onSubmit={submit}>
      {action === 'visit' && <><label className="field-label" htmlFor="visit-observations">Medical observations (optional)</label><textarea id="visit-observations" className="textarea" rows={5} value={observations} onChange={event => setObservations(event.target.value)} placeholder="Enter observations for this fictional patient." /><p className="field-help">Completing this visit saves the observations in the patient’s visit history and medical notes.</p></>}
      {action === 'discharge' && <p>This sends a recommendation for administrator review. Eligibility will be checked again when discharge is processed. The patient remains admitted until then.</p>}
      {action === 'death' && <><p className="death-notice">Confirm only a medically verified death for this fictional demo patient. This blocks routine care and discharge recommendations. An administrator must record the outcome before the bed is released.</p><label className="confirmation-check"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />I confirm that this fictional patient’s death has been medically verified.</label></>}
      <p className="form-error" role="alert">{error || blocked}</p>
      <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button type="submit" className={action === 'death' ? 'button button-danger' : 'button button-primary'} disabled={!!blocked || (action === 'death' && !confirmed)}>{action === 'visit' ? 'Complete visit' : action === 'discharge' ? 'Send recommendation' : 'Confirm death'}</button></div>
    </form>
  </Modal>
}
