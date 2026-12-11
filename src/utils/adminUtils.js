import { CONFIG, isActive } from './patientUtils.js'
import { dischargeReason } from './doctorUtils.js'

export function outcomeBlockReason(patient, kind, now = new Date(), config = CONFIG) {
  if (!patient) return 'Patient not found.'
  if (!isActive(patient)) return 'This patient’s outcome is already finalized.'
  if (kind === 'death') return patient.deathConfirmed ? null : 'Doctor confirmation is required before recording death.'
  if (kind !== 'discharge') return 'Invalid outcome action.'
  if (!patient.dischargeRecommended) return 'A doctor discharge recommendation is required.'
  return dischargeReason(patient, now, config)
}
export function filterAdminPatients(patients, search = '', status = 'active') {
  const query = search.trim().toLowerCase()
  return patients.filter(patient => {
    if (status === 'active' && !isActive(patient)) return false
    if (status === 'recovered' && patient.finalOutcome !== 'recovered') return false
    if (status === 'deceased' && patient.finalOutcome !== 'deceased') return false
    const values = [patient.fullName, patient.id]
    if (patient.bedNumber !== null) values.push('room ' + patient.roomNumber, 'bed ' + patient.bedNumber)
    return values.join(' ').toLowerCase().includes(query)
  })
}
export function pendingOutcomes(patients, kind = 'all') {
  return patients.filter(patient => isActive(patient) && (
    (kind !== 'discharge' && patient.deathConfirmed) ||
    (kind !== 'death' && patient.dischargeRecommended && !patient.deathConfirmed)
  ))
}
