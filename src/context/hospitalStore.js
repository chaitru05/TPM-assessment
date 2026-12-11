import { createPatient, createSeedData } from '../data/seedData.js'
import { loadHospitalData, saveHospitalData, validateData } from '../data/storage.js'
import { localDate, isDateOnly } from '../utils/dateUtils.js'
import { CONFIG, isActive, hasTemperatureToday, hasDoctorVisitToday, isDischargeEligible } from '../utils/patientUtils.js'

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value)
    Object.values(value).forEach(freeze)
  }
  return value
}
export function createHospitalStore({ storage, getRole = () => null, clock = () => new Date(), config = CONFIG }) {
  const loaded = loadHospitalData(storage, clock())
  let snapshot = freeze({ ...loaded.data, storageWarning: loaded.warning })
  const listeners = new Set()
  function publish(data, warning = null) {
    snapshot = freeze({ ...data, storageWarning: warning })
    listeners.forEach(listener => listener())
  }
  function requireRole(role) {
    if (getRole() !== role) throw new Error('This action requires the ' + role + ' role.')
  }
  function commit(data) {
    validateData(data)
    try { saveHospitalData(storage, data) }
    catch { throw new Error('Changes could not be saved. Check browser storage availability; no changes were applied.') }
    publish(data)
    return data
  }
  function updatePatient(id, role, change) {
    requireRole(role)
    const patient = snapshot.patients.find(item => item.id === id)
    if (!patient) throw new Error('Patient not found.')
    if (!isActive(patient)) throw new Error('This patient is no longer admitted.')
    const updated = change(patient, clock())
    commit({ version: 1, beds: snapshot.beds, patients: snapshot.patients.map(item => item.id === id ? updated : item) })
    return updated
  }
  const ensureRoutine = patient => {
    if (patient.deathConfirmed) throw new Error('Routine care cannot be recorded after death confirmation.')
  }
  const id = () => crypto.randomUUID()
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    initializePersistence() {
      try { saveHospitalData(storage, { version: 1, beds: snapshot.beds, patients: snapshot.patients }) }
      catch { publish(snapshot, 'Browser storage is unavailable. Changes cannot be saved until storage is restored.') }
    },
    admitPatient(input) {
      requireRole('administrator')
      if (!input || typeof input.fullName !== 'string' || !input.fullName.trim()) throw new Error('Patient name is required.')
      const age = !['number', 'string'].includes(typeof input.age) || String(input.age).trim() === '' ? NaN : Number(input.age)
      if (!Number.isInteger(age) || age < 0 || age > 120) throw new Error('Age must be a whole number from 0 to 120.')
      if (!['Male', 'Female', 'Other', 'Prefer not to say'].includes(input.gender)) throw new Error('Select a valid gender.')
      if (!isDateOnly(input.admissionDate) || input.admissionDate > localDate(clock())) throw new Error('Admission date must be valid and cannot be in the future.')
      const active = snapshot.patients.filter(isActive)
      if (active.length >= CONFIG.capacity) throw new Error('Facility is at full capacity. No beds are currently available.')
      const bedNumber = !['number', 'string'].includes(typeof input.bedNumber) || String(input.bedNumber).trim() === '' ? NaN : Number(input.bedNumber)
      const bed = snapshot.beds.find(item => item.number === bedNumber)
      if (!bed || active.some(item => item.bedNumber === bed.number)) throw new Error('Select an available bed.')
      const patient = createPatient({ id: 'CT-' + id(), fullName: input.fullName.trim(), age, gender: input.gender,
        admissionDate: input.admissionDate, bedNumber: bed.number, roomNumber: bed.roomNumber })
      commit({ version: 1, beds: snapshot.beds, patients: [...snapshot.patients, patient] })
      return patient
    },
    recordTemperature(patientId, value) {
      return updatePatient(patientId, 'nurse', (patient, now) => {
        ensureRoutine(patient)
        if (hasTemperatureToday(patient, now)) throw new Error('Temperature is already recorded today.')
        if (!['number', 'string'].includes(typeof value) || String(value).trim() === '' || !Number.isFinite(Number(value)) ||
          Number(value) < config.minTemperature || Number(value) > config.maxTemperature) throw new Error('Enter a valid temperature from ' + config.minTemperature + ' to ' + config.maxTemperature + ' °F.')
        return { ...patient, temperatureRecords: [...patient.temperatureRecords, { id: id(), value: Number(value), timestamp: now.toISOString() }] }
      })
    },
    completeDoctorVisit(patientId, observations = '') {
      return updatePatient(patientId, 'doctor', (patient, now) => {
        ensureRoutine(patient)
        if (!hasTemperatureToday(patient, now)) throw new Error('A routine visit requires today’s temperature. This does not restrict urgent clinical care.')
        if (hasDoctorVisitToday(patient, now)) throw new Error('A doctor visit is already completed today.')
        if (typeof observations !== 'string') throw new Error('Observations must be text.')
        const timestamp = now.toISOString()
        return { ...patient, doctorVisitRecords: [...patient.doctorVisitRecords, { id: id(), timestamp, observations: observations.trim() }],
          medicalNotes: observations.trim() ? [...patient.medicalNotes, { id: id(), text: observations.trim(), timestamp }] : patient.medicalNotes }
      })
    },
    recommendDischarge(patientId) {
      return updatePatient(patientId, 'doctor', (patient, now) => {
        if (!isDischargeEligible(patient, now, config)) throw new Error('Patient does not meet the three-full-day fever-free criterion.')
        if (patient.dischargeRecommended) throw new Error('Discharge is already recommended.')
        return { ...patient, dischargeRecommended: true, dischargeRecommendationDate: now.toISOString() }
      })
    },
    dischargePatient(patientId) {
      return updatePatient(patientId, 'administrator', (patient, now) => {
        if (!patient.dischargeRecommended || !isDischargeEligible(patient, now, config)) throw new Error('A current recommendation and valid discharge eligibility are required.')
        return { ...patient, status: 'discharged', finalOutcome: 'recovered', outcomeDate: now.toISOString(),
          dischargeDate: now.toISOString(), bedNumber: null, roomNumber: null }
      })
    },
    confirmDeath(patientId) {
      return updatePatient(patientId, 'doctor', (patient, now) => {
        if (patient.deathConfirmed) throw new Error('Death is already confirmed.')
        return { ...patient, deathConfirmed: true, deathConfirmationDate: now.toISOString(),
          dischargeRecommended: false, dischargeRecommendationDate: null }
      })
    },
    recordDeath(patientId) {
      return updatePatient(patientId, 'administrator', (patient, now) => {
        if (!patient.deathConfirmed) throw new Error('Doctor confirmation is required before recording death.')
        return { ...patient, status: 'deceased', finalOutcome: 'deceased', outcomeDate: now.toISOString(), bedNumber: null, roomNumber: null }
      })
    },
    resetDemoData() {
      requireRole('administrator')
      return commit(createSeedData(clock()))
    },
  }
}
