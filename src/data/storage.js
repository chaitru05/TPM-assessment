import { createBeds, createSeedData } from './seedData.js'
import { CONFIG } from '../utils/patientUtils.js'
import { isDateOnly, localDate } from '../utils/dateUtils.js'

export const STORAGE_KEY = 'caretrack.hospital.v1'
const timestampValid = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value
export function validateData(data) {
  if (!data || data.version !== 1 || JSON.stringify(data.beds) !== JSON.stringify(createBeds()) || !Array.isArray(data.patients)) throw new Error('Invalid hospital data.')
  const ids = new Set(), occupied = new Set(), recordIds = new Set()
  for (const patient of data.patients) {
    if (!patient || typeof patient.id !== 'string' || !patient.id || ids.has(patient.id)) throw new Error('Invalid patient ID.')
    ids.add(patient.id)
    if (typeof patient.fullName !== 'string' || !patient.fullName.trim() || !Number.isInteger(patient.age) || patient.age < 0 || patient.age > 120 ||
      !['Female', 'Male', 'Other', 'Prefer not to say'].includes(patient.gender) || !isDateOnly(patient.admissionDate) ||
      !['admitted', 'discharged', 'deceased'].includes(patient.status) ||
      typeof patient.dischargeRecommended !== 'boolean' || typeof patient.deathConfirmed !== 'boolean' ||
      !Array.isArray(patient.medicalNotes) || !Array.isArray(patient.temperatureRecords) || !Array.isArray(patient.doctorVisitRecords)) throw new Error('Invalid patient record.')
    for (const key of ['dischargeRecommendationDate', 'dischargeDate', 'outcomeDate', 'deathConfirmationDate']) {
      if (patient[key] !== null && !timestampValid(patient[key])) throw new Error('Invalid outcome date.')
    }
    if (patient.dischargeRecommended !== (patient.dischargeRecommendationDate !== null) ||
      patient.deathConfirmed !== (patient.deathConfirmationDate !== null)) throw new Error('Invalid confirmation.')
    if (patient.status === 'admitted') {
      if (patient.finalOutcome !== null || patient.outcomeDate !== null || patient.dischargeDate !== null ||
        !Number.isInteger(patient.bedNumber) || patient.bedNumber < 1 || patient.bedNumber > CONFIG.capacity ||
        patient.roomNumber !== Math.floor((patient.bedNumber - 1) / 4) + 1 || occupied.has(patient.bedNumber)) throw new Error('Invalid bed allocation.')
      occupied.add(patient.bedNumber)
    } else if (patient.bedNumber !== null || patient.roomNumber !== null || !patient.outcomeDate ||
      (patient.status === 'discharged' && (patient.finalOutcome !== 'recovered' || patient.dischargeDate !== patient.outcomeDate)) ||
      (patient.status === 'deceased' && (patient.finalOutcome !== 'deceased' || !patient.deathConfirmed || patient.dischargeDate !== null))) throw new Error('Invalid resolved patient.')
    for (const [key, temperature] of [['temperatureRecords', true], ['doctorVisitRecords', false]]) {
      const days = new Set()
      for (const record of patient[key]) {
        if (!record || typeof record.id !== 'string' || !record.id || recordIds.has(record.id) || !timestampValid(record.timestamp)) throw new Error('Invalid care record.')
        recordIds.add(record.id)
        const day = localDate(record.timestamp)
        if (days.has(day) || day < patient.admissionDate) throw new Error('Duplicate or invalid care date.')
        days.add(day)
        if (temperature ? (!Number.isFinite(record.value) || record.value < CONFIG.minTemperature || record.value > CONFIG.maxTemperature) : typeof record.observations !== 'string') throw new Error('Invalid care values.')
      }
    }
    for (const note of patient.medicalNotes) {
      if (!note || typeof note.text !== 'string' || !timestampValid(note.timestamp)) throw new Error('Invalid medical note.')
    }
  }
  return data
}
export function loadHospitalData(storage, now) {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (raw !== null) return { data: validateData(JSON.parse(raw)), warning: null }
    return { data: createSeedData(now), warning: null }
  } catch {
    return { data: createSeedData(now), warning: 'Saved data is unavailable or invalid. A fresh fictional dataset has been loaded.' }
  }
}
export function saveHospitalData(storage, data) {
  storage.setItem(STORAGE_KEY, JSON.stringify(validateData(data)))
}
