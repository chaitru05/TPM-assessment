import test from 'node:test'
import assert from 'node:assert/strict'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { createSessionStore, ROLE_STORAGE_KEY } from '../src/context/sessionStore.js'
import { createSeedData } from '../src/data/seedData.js'
import { STORAGE_KEY } from '../src/data/storage.js'
import { getStatistics } from '../src/utils/analyticsUtils.js'
function fixture() {
  let now = new Date('2026-12-09T12:00:00')
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  const session = createSessionStore(storage)
  session.selectRole('administrator')
  const store = createHospitalStore({ storage, getRole: session.getRole, clock: () => now })
  return { store, session, storage, now: () => now, setNow: value => { now = value } }
}
test('reset restores original fictional data relative to today and preserves role', () => {
  const f = fixture()
  f.store.dischargePatient('CT-0001')
  f.store.admitPatient({ fullName: 'Temporary Fictional Patient', age: 25, gender: 'Other', admissionDate: '2026-12-09', bedNumber: 1 })
  f.setNow(new Date('2026-12-11T12:00:00'))
  f.store.resetDemoData()
  const data = f.store.getSnapshot()
  const seed = createSeedData(f.now())
  assert.deepEqual(data.patients, seed.patients)
  assert.deepEqual(data.beds, seed.beds)
  const stats = getStatistics(data.patients, data.beds, f.now())
  assert.equal(stats.activePatients, 74)
  assert.equal(stats.occupiedBeds, 74)
  assert.equal(stats.availableBeds, 0)
  assert.equal(stats.recovered, 17)
  assert.equal(stats.deceased, 3)
  assert.equal(f.session.getRole(), 'administrator')
  assert.equal(f.storage.getItem(ROLE_STORAGE_KEY), 'administrator')
  assert.deepEqual(JSON.parse(f.storage.getItem(STORAGE_KEY)), seed)
})
test('reset failure preserves current state and saved patient data', () => {
  const f = fixture()
  f.store.dischargePatient('CT-0001')
  const before = f.store.getSnapshot()
  const saved = f.storage.getItem(STORAGE_KEY)
  f.storage.setItem = () => { throw new Error('Storage unavailable') }
  assert.throws(() => f.store.resetDemoData(), /could not be saved/)
  assert.equal(f.store.getSnapshot(), before)
  assert.equal(f.storage.getItem(STORAGE_KEY), saved)
  assert.equal(f.session.getRole(), 'administrator')
})
test('reset checks current role and notifies subscribers only on success', () => {
  const f = fixture()
  let notifications = 0
  const unsubscribe = f.store.subscribe(() => { notifications++ })
  for (const role of ['nurse', 'doctor', null]) {
    f.session.selectRole(role)
    assert.throws(() => f.store.resetDemoData(), /requires/)
  }
  assert.equal(notifications, 0)
  f.session.selectRole('administrator')
  f.store.resetDemoData()
  assert.equal(notifications, 1)
  unsubscribe()
})
