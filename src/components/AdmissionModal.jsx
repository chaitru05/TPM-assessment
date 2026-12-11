import { useState } from 'react'
import toast from 'react-hot-toast'
import { useHospital } from '../context/useHospital.js'
import { localDate } from '../utils/dateUtils.js'
import Modal from './Modal'

export default function AdmissionModal({ onClose }) {
  const { admitPatient, getAvailableBeds, statistics } = useHospital()
  const [form, setForm] = useState(() => ({ fullName: '', age: '', gender: '', admissionDate: localDate(), bedNumber: '' }))
  const [error, setError] = useState('')
  const beds = getAvailableBeds()
  const full = !beds.length || statistics.activePatients >= statistics.capacity
  const bedUnavailable = form.bedNumber && !beds.some(bed => bed.number === Number(form.bedNumber))
  function change(event) {
    setForm(previous => ({ ...previous, [event.target.name]: event.target.value }))
    setError('')
  }
  function submit(event) {
    event.preventDefault()
    try {
      const patient = admitPatient(form)
      toast.success(patient.fullName + ' admitted to bed ' + patient.bedNumber + '. Patient ID: ' + patient.id, { duration: 6000 })
      onClose()
    } catch (failure) {
      setError(failure.message)
      toast.error(failure.message)
    }
  }
  return <Modal title="Admit a patient" onClose={onClose}>
    <p className="field-help admission-intro">Use fictional patient details only. A unique patient ID is generated when admission is saved.</p>
    {full && <p className="capacity-notice" role="status">Facility is at full capacity. No beds are currently available.</p>}
    <form onSubmit={submit} noValidate>
      <div className="admission-fields">
        <div className="full-width"><label className="field-label" htmlFor="admit-name">Patient name</label><input id="admit-name" className="input" name="fullName" value={form.fullName} onChange={change} autoComplete="off" required /></div>
        <div><label className="field-label" htmlFor="admit-age">Age</label><input id="admit-age" className="input" name="age" type="number" min="0" max="120" step="1" value={form.age} onChange={change} required /></div>
        <div><label className="field-label" htmlFor="admit-gender">Gender</label><select id="admit-gender" className="select" name="gender" value={form.gender} onChange={change} required><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></div>
        <div><label className="field-label" htmlFor="admit-date">Admission date</label><input id="admit-date" className="input" name="admissionDate" type="date" max={localDate()} value={form.admissionDate} onChange={change} required /></div>
        <div><label className="field-label" htmlFor="admit-bed">Available bed</label><select id="admit-bed" className="select" name="bedNumber" value={form.bedNumber} onChange={change} required disabled={full}><option value="">Select available bed</option>{bedUnavailable && <option value={form.bedNumber} disabled>Selected bed is no longer available</option>}{beds.map(bed => <option key={bed.number} value={bed.number}>Bed {bed.number} · Room {bed.roomNumber}</option>)}</select></div>
      </div>
      <p className="form-error" role="alert">{error || (bedUnavailable ? 'Select another available bed.' : '')}</p>
      <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={full || !!bedUnavailable}>Admit patient</button></div>
    </form>
  </Modal>
}
