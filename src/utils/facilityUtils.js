import { isActive } from './patientUtils.js'

export const BENCHMARKS = Object.freeze({ mortality: 15, recovery: 85 })
export const formatRate = value => value === null || !Number.isFinite(value) ? 'N/A' : value.toLocaleString(undefined, { maximumFractionDigits: 1 }) + '%'
export const exceedsMortalityBenchmark = statistics => statistics.mortalityRate !== null && statistics.mortalityRate > BENCHMARKS.mortality
export function getBedView(patients, beds) {
  const occupants = new Map(patients.filter(isActive).map(patient => [patient.bedNumber, patient]))
  return beds.map(bed => {
    const patient = occupants.get(bed.number) ?? null
    return { ...bed, patient, status: !patient ? 'available' : patient.dischargeRecommended && !patient.deathConfirmed ? 'pending' : 'occupied' }
  })
}
export function getDailyTaskData(statistics) {
  return [
    { name: 'Temperature', completed: statistics.temperaturesToday, pending: statistics.pendingTemperatures },
    { name: 'Doctor visit', completed: statistics.visitsToday, pending: statistics.pendingVisits },
  ]
}
