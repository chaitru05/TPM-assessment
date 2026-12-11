import { CONFIG, isActive, hasTemperatureToday, hasDoctorVisitToday, getLatestTemperature, getFeverFreeDays, isDischargeEligible } from './patientUtils.js'
import { localDate } from './dateUtils.js'

export function visitBlockReason(patient, now = new Date()) {
  if (!isActive(patient)) return 'Patient is no longer admitted.'
  if (patient.deathConfirmed) return 'Routine visits are unavailable after death confirmation.'
  if (hasDoctorVisitToday(patient, now)) return 'Today’s routine visit is already completed.'
  if (!hasTemperatureToday(patient, now)) return 'Awaiting today’s temperature for the routine visit.'
  return null
}
export function dischargeReason(patient, now = new Date(), config = CONFIG) {
  if (!isActive(patient)) return 'Patient is no longer admitted.'
  if (patient.deathConfirmed) return 'Discharge is unavailable after death confirmation.'
  const latest = getLatestTemperature(patient)
  if (!latest) return 'No temperature readings are available.'
  if (latest.value >= config.feverThreshold) return 'The latest temperature indicates fever.'
  const days = getFeverFreeDays(patient, now, config)
  if (days < config.requiredFeverFreeDays) return days + ' of ' + config.requiredFeverFreeDays + ' full consecutive fever-free days completed. Missing days break the streak; today and the partial admission day do not count.'
  return null
}
export function filterDoctorPatients(patients, search = '', filter = 'all', now = new Date(), config = CONFIG) {
  const query = search.trim().toLowerCase()
  return patients.filter(patient => {
    if (!isActive(patient)) return false
    if (![patient.fullName, patient.id, 'room ' + patient.roomNumber, 'bed ' + patient.bedNumber].join(' ').toLowerCase().includes(query)) return false
    if (filter === 'ready') return !visitBlockReason(patient, now)
    if (filter === 'awaiting') return !patient.deathConfirmed && !hasTemperatureToday(patient, now)
    if (filter === 'completed') return hasDoctorVisitToday(patient, now)
    if (filter === 'eligible') return isDischargeEligible(patient, now, config)
    if (filter === 'recommended') return patient.dischargeRecommended
    return true
  })
}
export function temperatureChartData(patient) {
  const records = [...patient.temperatureRecords].sort((a, b) => a.timestamp.localeCompare(b.timestamp))
  const points = []
  records.forEach((record, index) => {
    if (index) {
      const priorDay = new Date(localDate(records[index - 1].timestamp) + 'T12:00:00')
      priorDay.setDate(priorDay.getDate() + 1)
      if (localDate(priorDay) < localDate(record.timestamp)) {
        points.push({ timestamp: priorDay.getTime(), value: null })
      }
    }
    points.push({ timestamp: Date.parse(record.timestamp), value: record.value })
  })
  return points
}
