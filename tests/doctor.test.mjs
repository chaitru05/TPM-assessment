import test from 'node:test'
import assert from 'node:assert/strict'
import { createSeedData } from '../src/data/seedData.js'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { filterDoctorPatients, dischargeReason, visitBlockReason, temperatureChartData } from '../src/utils/doctorUtils.js'
import { CONFIG, isDischargeEligible } from '../src/utils/patientUtils.js'
import { getStatistics } from '../src/utils/analyticsUtils.js'
import { localDate } from '../src/utils/dateUtils.js'
const now = new Date('2026-12-09T12:00:00')
function fixture() {
  let role = 'doctor'
  let time = now
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const store = createHospitalStore({ storage, getRole: () => role, clock: () => time })
  return { store, storage, role: value => { role = value }, time: value => { time = value } }
}
test('doctor filters match shared summary and search excludes resolved patients', () => {
  const data = createSeedData(now)
  const stats = getStatistics(data.patients, data.beds, now)
  const filtered = filter => filterDoctorPatients(data.patients, '', filter, now)
  assert.equal(filtered('all').length, 74)
  assert.equal(filtered('ready').length, stats.readyForReview)
  assert.equal(filtered('awaiting').length, stats.pendingTemperatures)
  assert.equal(filtered('completed').length, stats.visitsToday)
  assert.equal(filtered('eligible').length, stats.dischargeEligible)
  assert.equal(filtered('recommended').length, stats.pendingDischarges)
  assert.equal(filterDoctorPatients(data.patients, '  AVERY ASHFORD ', 'all', now)[0].id, 'CT-0001')
  assert.equal(filterDoctorPatients(data.patients, 'CT-0075', 'all', now).length, 0)
})
test('displayed eligibility reasons agree with centralized rules', () => {
  const { patients } = createSeedData(now)
  for (const config of [CONFIG, { ...CONFIG, feverThreshold: 98 }, { ...CONFIG, requiredFeverFreeDays: 6 }]) {
    for (const patient of patients) assert.equal(!dischargeReason(patient, now, config), isDischargeEligible(patient, now, config))
  }
  assert.match(dischargeReason(patients[1], now), /latest temperature/)
  assert.match(dischargeReason(patients[2], now), /Missing days/)
  assert.match(dischargeReason({ ...patients[0], deathConfirmed: true }, now), /death confirmation/)
})
test('complete visit saves notes, updates counts, persists and blocks duplicates', () => {
  const f = fixture()
  const initial = f.store.getSnapshot()
  const ready = filterDoctorPatients(initial.patients, '', 'ready', now)[0]
  const before = getStatistics(initial.patients, initial.beds, now)
  const updated = f.store.completeDoctorVisit(ready.id, '  Fictional observation\nFollow-up recorded.  ')
  assert.equal(updated.medicalNotes.at(-1).text, 'Fictional observation\nFollow-up recorded.')
  assert.equal(updated.doctorVisitRecords.at(-1).observations, updated.medicalNotes.at(-1).text)
  const current = f.store.getSnapshot()
  assert.equal(getStatistics(current.patients, current.beds, now).visitsToday, before.visitsToday + 1)
  assert.match(visitBlockReason(updated, now), /already completed/)
  assert.throws(() => f.store.completeDoctorVisit(ready.id), /already/)
  const reloaded = createHospitalStore({ storage: f.storage, clock: () => now })
  assert.deepEqual(reloaded.getSnapshot().patients, current.patients)
})
test('discharge recommendation is visible to administrator without releasing bed', () => {
  const f = fixture()
  const candidate = f.store.getSnapshot().patients.find(patient => isDischargeEligible(patient, now) && !patient.dischargeRecommended)
  const updated = f.store.recommendDischarge(candidate.id)
  assert.equal(updated.status, 'admitted')
  assert.equal(updated.bedNumber, candidate.bedNumber)
  assert.equal(updated.dischargeRecommendationDate, now.toISOString())
  f.role('administrator')
  assert.ok(f.store.getSnapshot().patients.filter(patient => patient.dischargeRecommended).some(patient => patient.id === candidate.id))
  assert.throws(() => f.store.recommendDischarge(candidate.id), /requires/)
})
test('eligibility is rechecked after fever or date rollover while a dialog could be open', () => {
  const f = fixture()
  f.role('nurse')
  f.store.recordTemperature('CT-0004', 100.4)
  f.role('doctor')
  assert.throws(() => f.store.recommendDischarge('CT-0004'), /criterion/)
  f.time(new Date('2026-12-10T12:00:00'))
  assert.throws(() => f.store.recommendDischarge('CT-0001'), /criterion/)
})
test('death confirmation blocks actions and exposes pending outcome to administrator', () => {
  const f = fixture()
  const updated = f.store.confirmDeath('CT-0001')
  assert.equal(updated.deathConfirmed, true)
  assert.equal(updated.dischargeRecommended, false)
  assert.equal(updated.bedNumber, 1)
  assert.equal(updated.status, 'admitted')
  assert.match(visitBlockReason(updated, now), /death confirmation/)
  assert.match(dischargeReason(updated, now), /death confirmation/)
  assert.throws(() => f.store.confirmDeath('CT-0001'), /already/)
  assert.throws(() => f.store.recommendDischarge('CT-0001'), /criterion/)
  f.role('administrator')
  assert.ok(f.store.getSnapshot().patients.find(patient => patient.id === 'CT-0001').deathConfirmed)
})
test('chart preserves exact readings, orders by time and leaves gaps for missing days', () => {
  const patient = createSeedData(now).patients[2]
  const chart = temperatureChartData(patient)
  const measured = chart.filter(point => point.value !== null)
  assert.equal(measured.length, patient.temperatureRecords.length)
  assert.ok(chart.some(point => point.value === null))
  assert.ok(chart.every((point, index) => !index || point.timestamp > chart[index - 1].timestamp))
  const missingDay = chart.find(point => point.value === null)
  assert.equal(localDate(missingDay.timestamp), '2026-12-07')
  assert.deepEqual(temperatureChartData({ temperatureRecords: [] }), [])
  const single = { temperatureRecords: [{ timestamp: now.toISOString(), value: 100.39 }] }
  assert.equal(temperatureChartData(single)[0].value, 100.39)
})
