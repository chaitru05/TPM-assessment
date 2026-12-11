import test from 'node:test'
import assert from 'node:assert/strict'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { createSessionStore } from '../src/context/sessionStore.js'
import { getStatistics } from '../src/utils/analyticsUtils.js'
import { getBedView, exceedsMortalityBenchmark } from '../src/utils/facilityUtils.js'
const now = new Date('2026-12-11T12:00:00')
function setup() {
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  const session = createSessionStore(storage)
  const store = createHospitalStore({ storage, getRole: session.getRole, clock: () => now })
  const stats = () => { const data = store.getSnapshot(); return getStatistics(data.patients, data.beds, now) }
  return { store, session, storage, stats }
}
test('README judge walkthrough completes through all three roles with expected metrics', () => {
  const { store, session, storage, stats } = setup()
  session.selectRole('administrator')
  store.resetDemoData()
  assert.equal(stats().occupiedBeds, 74)
  session.selectRole('nurse')
  store.recordTemperature('CT-0004', 98.6)
  assert.equal(stats().temperaturesToday, 50)
  assert.equal(stats().pendingTemperatures, 24)
  assert.throws(() => store.recordTemperature('CT-0004', 99), /already/)
  session.selectRole('doctor')
  assert.throws(() => store.completeDoctorVisit('CT-0001'), /requires today/)
  store.completeDoctorVisit('CT-0004', 'Routine review completed for demonstration.')
  assert.equal(stats().visitsToday, 25)
  assert.throws(() => store.completeDoctorVisit('CT-0004'), /already/)
  assert.throws(() => store.recommendDischarge('CT-0002'), /criterion/)
  store.recommendDischarge('CT-0004')
  session.selectRole('administrator')
  store.dischargePatient('CT-0004')
  assert.equal(stats().recovered, 18)
  assert.equal(stats().availableBeds, 1)
  assert.equal(getBedView(store.getSnapshot().patients, store.getSnapshot().beds)[3].status, 'available')
  store.admitPatient({ fullName: 'Fictional Judge Demo', age: 28, gender: 'Other', admissionDate: '2026-12-11', bedNumber: 4 })
  assert.equal(stats().occupiedBeds, 74)
  session.selectRole('doctor')
  store.confirmDeath('CT-0002')
  assert.equal(stats().occupiedBeds, 74)
  session.selectRole('administrator')
  store.recordDeath('CT-0002')
  assert.equal(stats().deceased, 4)
  assert.equal(stats().resolvedCases, 22)
  assert.equal(stats().mortalityRate, 4 / 22 * 100)
  assert.equal(exceedsMortalityBenchmark(stats()), true)
  const records = store.getSnapshot().patients
  session.logout()
  assert.deepEqual(store.getSnapshot().patients, records)
  assert.throws(() => store.resetDemoData(), /requires/)
  const reloaded = createHospitalStore({ storage, clock: () => now })
  assert.deepEqual(reloaded.getSnapshot().patients, records)
})
test('bed allocation rejects booleans and arrays rather than coercing them', () => {
  const { store, session } = setup()
  session.selectRole('administrator')
  store.dischargePatient('CT-0001')
  const input = { fullName: 'Fictional Invalid Bed', age: 20, gender: 'Other', admissionDate: '2026-12-11' }
  for (const bedNumber of [true, false, [1], [], null, {}, ' ']) {
    assert.throws(() => store.admitPatient({ ...input, bedNumber }), /available bed/)
  }
})
