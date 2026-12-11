import { daysAgo, timestampOnDay } from '../utils/dateUtils.js'
import { CONFIG } from '../utils/patientUtils.js'

export function createBeds() {
  return Array.from({ length: CONFIG.capacity }, (_, index) => ({ number: index + 1, roomNumber: Math.floor(index / 4) + 1 }))
}
export function createPatient({ id, fullName, age, gender, admissionDate, bedNumber, roomNumber }) {
  return { id, fullName, age, gender, admissionDate, bedNumber, roomNumber,
    status: 'admitted', temperatureRecords: [], doctorVisitRecords: [], medicalNotes: [],
    dischargeRecommended: false, dischargeRecommendationDate: null, dischargeDate: null,
    finalOutcome: null, outcomeDate: null, deathConfirmed: false, deathConfirmationDate: null }
}
export function createSeedData(now = new Date()) {
  const firstNames = ['Avery', 'Blair', 'Casey', 'Devon', 'Emery', 'Finley', 'Harper', 'Jamie', 'Morgan', 'Quinn']
  const surnames = ['Ashford', 'Brookfield', 'Cedar', 'Dale', 'Everly', 'Fairmont', 'Glen', 'Hartwell', 'Iverson', 'Juniper']
  const beds = createBeds()
  const patients = Array.from({ length: 94 }, (_, index) => {
    const active = index < CONFIG.capacity
    const bed = active ? beds[index] : null
    const patient = createPatient({
      id: 'CT-' + String(index + 1).padStart(4, '0'),
      fullName: firstNames[index % 10] + ' ' + surnames[Math.floor(index / 10)],
      age: 19 + (index * 7 % 65), gender: index % 2 ? 'Female' : 'Male',
      admissionDate: daysAgo(active ? 8 + index % 5 : 20 + index % 6, now),
      bedNumber: bed?.number ?? null, roomNumber: bed?.roomNumber ?? null,
    })
    if (active) {
      for (let offset = 5; offset >= 0; offset--) {
        if ((offset === 0 && index % 3 === 0) || (offset === 2 && index % 4 === 2)) continue
        const value = index % 4 === 1 && offset <= 2 ? 101.2 : 97.8 + (index % 5) * 0.3
        const timestamp = timestampOnDay(daysAgo(offset, now), now)
        patient.temperatureRecords.push({ id: patient.id + '-T-' + offset, value, timestamp })
        if (offset > 0 || index % 2 === 0) patient.doctorVisitRecords.push({ id: patient.id + '-V-' + offset, timestamp, observations: 'Fictional routine review.' })
      }
      if (index % 8 === 0) {
        patient.dischargeRecommended = true
        patient.dischargeRecommendationDate = timestampOnDay(daysAgo(0, now), now)
      }
    } else {
      patient.finalOutcome = index < 91 ? 'recovered' : 'deceased'
      patient.status = index < 91 ? 'discharged' : 'deceased'
      patient.outcomeDate = timestampOnDay(daysAgo(2 + index % 7, now), now)
      patient.dischargeDate = index < 91 ? patient.outcomeDate : null
      patient.deathConfirmed = index >= 91
      patient.deathConfirmationDate = index >= 91 ? patient.outcomeDate : null
    }
    return patient
  })
  return { version: 1, beds, patients }
}
