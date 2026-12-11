import { useState } from 'react'
import toast from 'react-hot-toast'
import { useHospital } from '../context/useHospital.js'
import { outcomeBlockReason } from '../utils/adminUtils.js'
import Modal from './Modal'

export default function OutcomeProcessingModal({ patientId, kind, onClose }) {
  const { patients, dischargePatient, recordDeath, getFeverFreeDays, config } = useHospital()
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const patient = patients.find(item => item.id === patientId)
  const blocked = outcomeBlockReason(patient, kind, new Date(), config)
  const death = kind === 'death'
  function submit(event) {
    event.preventDefault()
    if (!confirmed || blocked) return
    try {
      if (death) recordDeath(patientId)
      else dischargePatient(patientId)
      toast.success(death ? 'Confirmed death recorded. The bed is now available.' : 'Patient discharged as recovered. The bed is now available.')
      onClose()
    } catch (failure) {
      setError(failure.message)
      toast.error(failure.message)
    }
  }
  return <Modal title={death ? 'Record confirmed death' : 'Process discharge'} onClose={onClose}>
    {patient && <div className="patient-summary"><strong>{patient.fullName}</strong><p>{patient.id} · Room {patient.roomNumber ?? '—'} · Bed {patient.bedNumber ?? '—'}</p><p>{death ? 'Doctor confirmation: ' + (patient.deathConfirmationDate ? new Date(patient.deathConfirmationDate).toLocaleString() : 'Not confirmed') : getFeverFreeDays(patient) + ' full consecutive fever-free days'}</p></div>}
    <form onSubmit={submit}><p className={death ? 'death-notice' : ''}>{death ? 'This finalizes the doctor-confirmed death outcome and releases the occupied bed.' : 'This records a recovered outcome and discharge date, and releases the occupied bed. The recommendation and current eligibility are revalidated when you confirm.'}</p>
      <label className="confirmation-check"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />{death ? 'I confirm administrative recording of this doctor-verified outcome.' : 'I confirm discharge of this patient as recovered.'}</label>
      <p className="form-error" role="alert">{error || blocked}</p>
      <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button type="submit" className={death ? 'button button-danger' : 'button button-primary'} disabled={!confirmed || !!blocked}>{death ? 'Record death' : 'Confirm discharge'}</button></div>
    </form>
  </Modal>
}
