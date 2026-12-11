import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useHospital } from '../context/useHospital.js'
import { temperatureBlockReason } from '../utils/nurseUtils.js'
import Modal from './Modal'

export default function TemperatureModal({ patientId, onClose }) {
  const { patients, recordTemperature, config } = useHospital()
  const patient = patients.find(item => item.id === patientId)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const blocked = patient ? temperatureBlockReason(patient, now) : 'Patient not found.'
  function save(event) {
    event.preventDefault()
    try {
      recordTemperature(patientId, value)
      toast.success('Temperature saved for ' + patient.fullName + '.')
      onClose()
    } catch (failure) {
      setError(failure.message)
      toast.error(failure.message)
    }
  }
  return <Modal title="Record temperature" onClose={onClose}>
    {patient && <div className="patient-summary"><strong>{patient.fullName}</strong><p>{patient.id} · Room {patient.roomNumber ?? '—'} · Bed {patient.bedNumber ?? '—'}</p></div>}
    <form onSubmit={save} noValidate>
      <p className="measurement-time">Current local time: <time dateTime={now.toISOString()}>{now.toLocaleString()}</time></p>
      <label className="field-label" htmlFor="temperature">Temperature (°F)</label>
      <input id="temperature" className="input" type="number" inputMode="decimal" step="any" min={config.minTemperature} max={config.maxTemperature} value={value} onChange={event => { setValue(event.target.value); setError('') }} required aria-invalid={!!error} aria-describedby="temperature-help temperature-error" disabled={!!blocked} />
      <p id="temperature-help" className="field-help">Enter {config.minTemperature}–{config.maxTemperature} °F. Readings at or above {config.feverThreshold} °F are marked as fever. One routine reading per local calendar day.</p>
      <p id="temperature-error" className="form-error" role="alert">{error || blocked}</p>
      <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={!!blocked}>Save temperature</button></div>
    </form>
  </Modal>
}
