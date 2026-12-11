import { localDate } from './dateUtils.js'
import { CONFIG, isActive, hasTemperatureToday } from './patientUtils.js'

export function getTodayTemperature(patient, now = new Date()) {
  return patient.temperatureRecords.find(record => localDate(record.timestamp) === localDate(now)) ?? null
}
export function temperatureBlockReason(patient, now = new Date()) {
  if (!isActive(patient)) return 'Patient is no longer admitted.'
  if (patient.deathConfirmed) return 'Routine care is unavailable after death confirmation.'
  if (hasTemperatureToday(patient, now)) return 'Temperature already recorded today.'
  return null
}
export function filterNursePatients(patients, search = '', filter = 'all', now = new Date(), config = CONFIG) {
  const query = search.trim().toLowerCase()
  return patients.filter(patient => {
    if (!isActive(patient)) return false
    const searchable = [patient.id, patient.fullName, 'room ' + patient.roomNumber, 'bed ' + patient.bedNumber].join(' ').toLowerCase()
    if (query && !searchable.includes(query)) return false
    const record = getTodayTemperature(patient, now)
    if (filter === 'pending') return !record
    if (filter === 'recorded') return !!record
    if (filter === 'fever') return !!record && record.value >= config.feverThreshold
    if (filter === 'normal') return !!record && record.value < config.feverThreshold
    return true
  })
}
