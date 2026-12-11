import test from 'node:test'
import assert from 'node:assert/strict'
import { createSessionStore, ROLE_STORAGE_KEY } from '../src/context/sessionStore.js'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { STORAGE_KEY } from '../src/data/storage.js'
import { canAccess, NAVIGATION } from '../src/utils/roleUtils.js'
import { getStatistics } from '../src/utils/analyticsUtils.js'
import { createSeedData } from '../src/data/seedData.js'
const now = new Date('2026-12-09T12:00:00')
function storage(initial = []) {
  const values = new Map(initial)
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
}
test('roles persist across reload, invalid roles are rejected, logout clears only role', () => {
  const memory = storage([[STORAGE_KEY, 'patient sentinel']])
  const session = createSessionStore(memory)
  assert.equal(session.getRole(), null)
  for (const role of ['nurse', 'doctor', 'administrator']) {
    session.selectRole(role)
    assert.equal(createSessionStore(memory).getRole(), role)
  }
  assert.throws(() => session.selectRole('owner'), /valid/)
  session.logout()
  assert.equal(session.getRole(), null)
  assert.equal(createSessionStore(memory).getRole(), null)
  assert.equal(memory.getItem(STORAGE_KEY), 'patient sentinel')
})
test('invalid saved role and blocked storage fail safely', () => {
  const invalid = createSessionStore(storage([[ROLE_STORAGE_KEY, 'owner']]))
  assert.equal(invalid.getRole(), null)
  assert.match(invalid.getSnapshot().warning, /invalid/)
  const blocked = createSessionStore({ getItem() { throw Error() }, setItem() { throw Error() }, removeItem() { throw Error() } })
  assert.equal(blocked.getRole(), null)
  blocked.selectRole('nurse')
  assert.equal(blocked.getRole(), 'nurse')
  assert.match(blocked.getSnapshot().warning, /could not be saved/)
  blocked.logout()
  assert.equal(blocked.getRole(), null)
  assert.match(blocked.getSnapshot().warning, /could not be cleared/)
})
test('all protected routes enforce the role matrix including aliases and encoded paths', () => {
  const routes = {
    '/': ['nurse', 'doctor', 'administrator'],
    '/patients': ['nurse', 'doctor', 'administrator'],
    '/patients/CT-0001': ['nurse', 'doctor', 'administrator'],
    '/temperatures': ['nurse'], '/nurse': ['nurse'],
    '/visits': ['doctor'], '/doctor': ['doctor'], '/discharge-review': ['doctor'],
    '/beds': ['administrator'], '/admin': ['administrator'], '/discharges': ['administrator'],
    '/analytics': ['doctor', 'administrator'],
  }
  for (const [path, allowed] of Object.entries(routes)) {
    for (const role of [null, 'owner', 'nurse', 'doctor', 'administrator']) {
      assert.equal(canAccess(role, path), allowed.includes(role), role + ': ' + path)
      assert.equal(canAccess(role, path.toUpperCase() + '/'), allowed.includes(role))
    }
  }
  assert.equal(canAccess('nurse', '/%62eds'), false)
  assert.equal(canAccess('nurse', '/%ZZ'), false)
})
test('navigation matches required role permissions', () => {
  assert.deepEqual(NAVIGATION.nurse.map(item => item[1]), ['Dashboard', 'Patients', 'Temperature Records'])
  assert.deepEqual(NAVIGATION.doctor.map(item => item[1]), ['Dashboard', 'Patients', 'Doctor Visits', 'Discharge Review', 'Analytics'])
  assert.deepEqual(NAVIGATION.administrator.map(item => item[1]), ['Dashboard', 'Patients', 'Bed Management', 'Discharges', 'Analytics'])
  for (const [role, links] of Object.entries(NAVIGATION)) {
    for (const [path] of links) assert.ok(canAccess(role, path))
  }
})
test('switching roles immediately changes mutation permissions and preserves patient data', () => {
  const memory = storage()
  const session = createSessionStore(memory)
  const hospital = createHospitalStore({ storage: memory, getRole: session.getRole, clock: () => now })
  hospital.initializePersistence()
  const initial = hospital.getSnapshot()
  assert.throws(() => hospital.recordTemperature('CT-0001', 98.6), /requires/)
  session.selectRole('nurse')
  assert.equal(hospital.getSnapshot(), initial)
  hospital.recordTemperature('CT-0001', 98.6)
  const afterReading = hospital.getSnapshot()
  const saved = memory.getItem(STORAGE_KEY)
  session.selectRole('doctor')
  assert.equal(hospital.getSnapshot(), afterReading)
  assert.equal(memory.getItem(STORAGE_KEY), saved)
  assert.throws(() => hospital.recordTemperature('CT-0004', 98.6), /requires/)
  hospital.completeDoctorVisit('CT-0001', 'Fictional review')
  const afterVisit = hospital.getSnapshot()
  session.selectRole('administrator')
  assert.equal(hospital.getSnapshot(), afterVisit)
  session.logout()
  assert.equal(hospital.getSnapshot(), afterVisit)
  assert.throws(() => hospital.resetDemoData(), /requires/)
  const reloaded = createHospitalStore({ storage: memory, clock: () => now })
  assert.deepEqual(reloaded.getSnapshot().patients, afterVisit.patients)
})
test('session listeners receive synchronous changes and unsubscribe correctly', () => {
  const session = createSessionStore(storage())
  const received = []
  const unsubscribe = session.subscribe(() => received.push(session.getRole()))
  session.selectRole('nurse')
  session.selectRole('doctor')
  session.logout()
  assert.deepEqual(received, ['nurse', 'doctor', null])
  unsubscribe()
  session.selectRole('administrator')
  assert.equal(received.length, 3)
})
test('nurse fever summary derives from current-day readings', () => {
  const data = createSeedData(now)
  assert.equal(getStatistics(data.patients, data.beds, now).feverToday, 13)
  assert.equal(getStatistics(data.patients, data.beds, new Date('2026-12-10T12:00:00')).feverToday, 0)
})
