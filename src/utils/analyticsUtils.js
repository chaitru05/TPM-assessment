import { localDate } from './dateUtils.js'
import { isActive, hasTemperatureToday, hasDoctorVisitToday, getOccupiedBeds, isDischargeEligible, CONFIG } from './patientUtils.js'

export const percentage = (numerator, denominator) => denominator ? numerator / denominator * 100 : null
export function getMortalityRate(patients) {
  const resolved = patients.filter(patient => patient.finalOutcome === 'recovered' || patient.finalOutcome === 'deceased')
  return percentage(resolved.filter(patient => patient.finalOutcome === 'deceased').length, resolved.length)
}
export function getRecoveryRate(patients) {
  const resolved = patients.filter(patient => patient.finalOutcome === 'recovered' || patient.finalOutcome === 'deceased')
  return percentage(resolved.filter(patient => patient.finalOutcome === 'recovered').length, resolved.length)
}
export function getStatistics(patients, beds, now = new Date(), config = CONFIG) {
  const active = patients.filter(isActive)
  const temperaturesToday = active.filter(patient => hasTemperatureToday(patient, now)).length
  const visitsToday = active.filter(patient => hasDoctorVisitToday(patient, now)).length
  const occupied = getOccupiedBeds(patients, beds).length
  const recovered = patients.filter(patient => patient.finalOutcome === 'recovered').length
  const deceased = patients.filter(patient => patient.finalOutcome === 'deceased').length
  return {
    totalPatients: patients.length, activePatients: active.length,
    occupiedBeds: occupied, availableBeds: beds.length - occupied, capacity: beds.length,
    feverToday: active.filter(patient => patient.temperatureRecords.some(record => localDate(record.timestamp) === localDate(now) && record.value >= config.feverThreshold)).length,
    temperaturesToday, pendingTemperatures: active.length - temperaturesToday,
    visitsToday, pendingVisits: active.length - visitsToday,
    readyForReview: active.filter(patient => !patient.deathConfirmed && hasTemperatureToday(patient, now) && !hasDoctorVisitToday(patient, now)).length,
    dischargeEligible: active.filter(patient => isDischargeEligible(patient, now, config)).length,
    pendingDischarges: active.filter(patient => patient.dischargeRecommended).length,
    recovered, deceased, resolvedCases: recovered + deceased,
    mortalityRate: getMortalityRate(patients), recoveryRate: getRecoveryRate(patients),
    occupancyRate: percentage(occupied, beds.length),
    temperatureCompletionRate: percentage(temperaturesToday, active.length),
    doctorVisitCompletionRate: percentage(visitsToday, active.length),
  }
}
