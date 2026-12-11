import test from 'node:test'
import assert from 'node:assert/strict'
import { filterNursePatients, getTodayTemperature, temperatureBlockReason } from '../src/utils/nurseUtils.js'
import { createSeedData } from '../src/data/seedData.js'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { getStatistics } from '../src/utils/analyticsUtils.js'
const now = new Date('2026-12-09T12:00:00')
test('nurse filters partition admitted patients and exclude historical records', () => {
  const { patients } = createSeedData(now)
  const filter = name => filterNursePatients(patients, '', name, now)
  assert.equal(filter('all').length, 74)
  assert.equal(filter('pending').length, 25)
  assert.equal(filter('recorded').length, 49)
  assert.equal(filter('fever').length, 13)
  assert.equal(filter('normal').length, 36)
  assert.equal(filter('pending').length + filter('recorded').length, filter('all').length)
  assert.equal(filter('normal').length + filter('fever').length, filter('recorded').length)
})
test('search matches name, ID, room and bed and combines with filters', () => {
  const { patients } = createSeedData(now)
  assert.equal(filterNursePatients(patients, '  AVERY ASHFORD  ', 'pending', now)[0].id, 'CT-0001')
  assert.equal(filterNursePatients(patients, 'CT-0001', 'recorded', now).length, 0)
  assert.equal(filterNursePatients(patients, 'CT-0001', 'all', now).length, 1)
  assert.ok(filterNursePatients(patients, 'room 1', 'all', now).length > 0)
  assert.equal(filterNursePatients(patients, 'bed 74', 'all', now)[0].bedNumber, 74)
  assert.equal(filterNursePatients(patients, 'no-such-patient', 'all', now).length, 0)
})
test('recording availability rejects duplicates, inactive patients and confirmed death', () => {
  const { patients } = createSeedData(now)
  assert.equal(temperatureBlockReason(patients[0], now), null)
  assert.match(temperatureBlockReason(patients[1], now), /already/)
  assert.match(temperatureBlockReason(patients[74], now), /no longer/)
  assert.match(temperatureBlockReason({ ...patients[0], deathConfirmed: true }, now), /death confirmation/)
  assert.equal(getTodayTemperature(patients[0], now), null)
})
test('save updates filter membership, nurse statistics, doctor view and persistent history', () => {
  const memory = new Map()
  const storage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) }
  let role = 'nurse'
  const store = createHospitalStore({ storage, clock: () => now, getRole: () => role })
  const before = store.getSnapshot()
  store.recordTemperature('CT-0001', '100.4')
  const after = store.getSnapshot()
  assert.equal(filterNursePatients(after.patients, 'CT-0001', 'pending', now).length, 0)
  assert.equal(filterNursePatients(after.patients, 'CT-0001', 'fever', now).length, 1)
  const oldStats = getStatistics(before.patients, before.beds, now)
  const newStats = getStatistics(after.patients, after.beds, now)
  assert.equal(newStats.temperaturesToday, oldStats.temperaturesToday + 1)
  assert.equal(newStats.pendingTemperatures, oldStats.pendingTemperatures - 1)
  assert.equal(newStats.feverToday, oldStats.feverToday + 1)
  assert.throws(() => store.recordTemperature('CT-0001', 98), /already/)
  role = 'doctor'
  assert.equal(getTodayTemperature(store.getSnapshot().patients[0], now).value, 100.4)
  assert.throws(() => store.recordTemperature('CT-0004', 98), /requires/)
  const reloaded = createHospitalStore({ storage, clock: () => now, getRole: () => role })
  assert.deepEqual(reloaded.getSnapshot().patients[0].temperatureRecords, after.patients[0].temperatureRecords)
})
test('new local day resets daily filters without discarding history', () => {
  const { patients } = createSeedData(now)
  const tomorrow = new Date('2026-12-10T00:00:00')
  assert.equal(filterNursePatients(patients, '', 'pending', tomorrow).length, 74)
  assert.equal(filterNursePatients(patients, '', 'recorded', tomorrow).length, 0)
  assert.equal(getTodayTemperature(patients[1], tomorrow), null)
  assert.ok(patients[1].temperatureRecords.length > 0)
})
