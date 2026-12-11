import { daysAgo, localDate } from './dateUtils.js'

export const CONFIG = Object.freeze({ capacity: 74, feverThreshold: 100.4, minTemperature: 90, maxTemperature: 110, requiredFeverFreeDays: 3 })
export const isActive = patient => patient.status === 'admitted'
export const hasTemperatureToday = (patient, now = new Date()) => patient.temperatureRecords.some(record => localDate(record.timestamp) === localDate(now))
export const hasDoctorVisitToday = (patient, now = new Date()) => patient.doctorVisitRecords.some(record => localDate(record.timestamp) === localDate(now))
export function getLatestTemperature(patient) {
  return patient.temperatureRecords.reduce((latest, record) => !latest || record.timestamp > latest.timestamp ? record : latest, null)
}
export function getFeverFreeDays(patient, now = new Date(), config = CONFIG) {
  let count = 0
  // Calendar arithmetic handles daylight-saving transitions without 24-hour assumptions.
  for (let offset = 1; offset <= patient.temperatureRecords.length; offset++) {
    const day = daysAgo(offset, now)
    if (day <= patient.admissionDate) break // A partial admission day is not a full day.
    const records = patient.temperatureRecords.filter(record => localDate(record.timestamp) === day)
    if (!records.length || records.some(record => record.value >= config.feverThreshold)) break
    count++
  }
  return count
}
export function isDischargeEligible(patient, now = new Date(), config = CONFIG) {
  const latest = getLatestTemperature(patient)
  return isActive(patient) && !patient.deathConfirmed && !!latest &&
    latest.value < config.feverThreshold &&
    getFeverFreeDays(patient, now, config) >= config.requiredFeverFreeDays
}
export const getOccupiedBeds = (patients, beds) => beds.filter(bed => patients.some(patient => isActive(patient) && patient.bedNumber === bed.number))
export const getAvailableBeds = (patients, beds) => beds.filter(bed => !patients.some(patient => isActive(patient) && patient.bedNumber === bed.number))
