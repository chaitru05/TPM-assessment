import test from 'node:test'
import assert from 'node:assert/strict'
import { createSeedData, createBeds } from '../src/data/seedData.js'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { getStatistics } from '../src/utils/analyticsUtils.js'
import { getBedView, formatRate, exceedsMortalityBenchmark, getDailyTaskData } from '../src/utils/facilityUtils.js'
const now = new Date('2026-12-09T12:00:00')
function fixture() {
  let role = 'administrator'
  const values = new Map()
  const store = createHospitalStore({ storage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }, getRole: () => role, clock: () => now })
  return { store, role: value => { role = value } }
}
function stats(store) { const data = store.getSnapshot(); return getStatistics(data.patients, data.beds, now) }
function beds(store) { const data = store.getSnapshot(); return getBedView(data.patients, data.beds) }
test('initial metrics and all 74 numbered bed states use actual records', () => {
  const data = createSeedData(now)
  const s = getStatistics(data.patients, data.beds, now)
  assert.equal(s.totalPatients, 94)
  assert.equal(s.activePatients, 74)
  assert.equal(s.resolvedCases, 20)
  assert.equal(s.recoveryRate, 85)
  assert.equal(s.mortalityRate, 15)
  assert.equal(s.occupancyRate, 100)
  assert.equal(exceedsMortalityBenchmark(s), false)
  const view = getBedView(data.patients, data.beds)
  assert.deepEqual(view.map(bed => bed.number), Array.from({ length: 74 }, (_, i) => i + 1))
  assert.equal(view.filter(bed => bed.status === 'pending').length, s.pendingDischarges)
  assert.equal(view.filter(bed => bed.status === 'available').length, 0)
  assert.ok(view.every(bed => bed.patient.status === 'admitted'))
})
test('empty denominators display N/A while empty facility occupancy remains zero', () => {
  const s = getStatistics([], createBeds(), now)
  for (const key of ['recoveryRate', 'mortalityRate', 'temperatureCompletionRate', 'doctorVisitCompletionRate']) {
    assert.equal(s[key], null)
    assert.equal(formatRate(s[key]), 'N/A')
  }
  assert.equal(s.occupancyRate, 0)
  assert.equal(formatRate(s.occupancyRate), '0%')
  assert.equal(exceedsMortalityBenchmark(s), false)
  assert.equal(getBedView([], createBeds()).filter(bed => bed.status === 'available').length, 74)
})
test('daily chart counts and rates update after routine care and exclude resolved patients', () => {
  const f = fixture()
  f.role('nurse')
  f.store.recordTemperature('CT-0001', 98.6)
  assert.equal(stats(f.store).temperatureCompletionRate, 50 / 74 * 100)
  f.role('doctor')
  f.store.completeDoctorVisit('CT-0001', 'Fictional review')
  assert.equal(stats(f.store).doctorVisitCompletionRate, 25 / 74 * 100)
  const chart = getDailyTaskData(stats(f.store))
  assert.deepEqual(chart.map(item => item.completed), [50, 25])
  assert.ok(chart.every(item => item.completed + item.pending === 74))
  f.role('administrator')
  f.store.dischargePatient('CT-0001')
  assert.equal(stats(f.store).temperatureCompletionRate, 49 / 73 * 100)
  assert.equal(stats(f.store).doctorVisitCompletionRate, 24 / 73 * 100)
})
test('recommendations, finalized outcomes and readmission change bed colors and occupants', () => {
  const f = fixture()
  assert.equal(beds(f.store)[0].status, 'pending')
  f.store.dischargePatient('CT-0001')
  assert.equal(beds(f.store)[0].status, 'available')
  assert.equal(beds(f.store)[0].patient, null)
  assert.equal(stats(f.store).occupancyRate, 73 / 74 * 100)
  const admitted = f.store.admitPatient({ fullName: 'Fictional Bed Patient', age: 32, gender: 'Other', admissionDate: '2026-12-09', bedNumber: 1 })
  assert.equal(beds(f.store)[0].status, 'occupied')
  assert.equal(beds(f.store)[0].patient.id, admitted.id)
  f.role('doctor')
  f.store.confirmDeath('CT-0009')
  assert.equal(beds(f.store)[8].status, 'occupied')
  assert.equal(stats(f.store).deceased, 3)
  f.role('administrator')
  f.store.recordDeath('CT-0009')
  assert.equal(beds(f.store)[8].status, 'available')
  assert.equal(stats(f.store).deceased, 4)
  assert.equal(exceedsMortalityBenchmark(stats(f.store)), true)
})
test('mortality benchmark compares exact rate, not rounded display', () => {
  assert.equal(exceedsMortalityBenchmark({ mortalityRate: 15 }), false)
  assert.equal(exceedsMortalityBenchmark({ mortalityRate: 15.001 }), true)
  assert.equal(exceedsMortalityBenchmark({ mortalityRate: 14.999 }), false)
})
