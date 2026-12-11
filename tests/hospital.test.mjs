import test from 'node:test'
import assert from 'node:assert/strict'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { createSeedData } from '../src/data/seedData.js'
import { STORAGE_KEY, validateData } from '../src/data/storage.js'
import { daysAgo, timestampOnDay } from '../src/utils/dateUtils.js'
import { CONFIG, getFeverFreeDays, isDischargeEligible, hasTemperatureToday, getAvailableBeds } from '../src/utils/patientUtils.js'
import { getStatistics, getMortalityRate, getRecoveryRate } from '../src/utils/analyticsUtils.js'

const now = new Date('2026-12-09T12:00:00')
function fixture(initial) {
  let role = null
  let time = now
  const values = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const store = createHospitalStore({ storage, getRole: () => role, clock: () => time })
  store.initializePersistence()
  return { store, storage, values, role: value => { role = value }, time: value => { time = value } }
}
const patient = (store, id = 'CT-0001') => store.getSnapshot().patients.find(item => item.id === id)
const admission = { fullName: 'Fictional Test', age: 33, gender: 'Other', admissionDate: '2026-12-09', bedNumber: 1 }

test('seed has exact occupancy, outcomes, unique identities and varied workflow states', () => {
  const data = validateData(createSeedData(now))
  const stats = getStatistics(data.patients, data.beds, now)
  assert.equal(stats.activePatients, 74)
  assert.equal(stats.occupiedBeds, 74)
  assert.equal(stats.availableBeds, 0)
  assert.equal(stats.recovered, 17)
  assert.equal(stats.deceased, 3)
  assert.equal(stats.mortalityRate, 15)
  assert.equal(stats.recoveryRate, 85)
  assert.equal(stats.temperaturesToday, 49)
  assert.equal(stats.visitsToday, 24)
  assert.ok(stats.dischargeEligible > 0 && stats.dischargeEligible < 74 && stats.pendingDischarges > 0)
  assert.equal(new Set(data.patients.map(item => item.fullName)).size, 94)
})
test('all mutations deny absent or unauthorized roles', () => {
  const f = fixture()
  for (const role of [null, 'nurse', 'doctor', 'administrator']) {
    f.role(role)
    const actions = [
      ['administrator', () => f.store.admitPatient(admission)],
      ['nurse', () => f.store.recordTemperature('CT-0001', 98.6)],
      ['doctor', () => f.store.completeDoctorVisit('CT-0001')],
      ['doctor', () => f.store.recommendDischarge('CT-0001')],
      ['administrator', () => f.store.dischargePatient('CT-0001')],
      ['doctor', () => f.store.confirmDeath('CT-0001')],
      ['administrator', () => f.store.recordDeath('CT-0001')],
      ['administrator', () => f.store.resetDemoData()],
    ]
    for (const [allowed, action] of actions) if (role !== allowed) assert.throws(action, /requires/)
  }
})
test('temperature and visit sequencing, validation, duplicates and persistence', () => {
  const f = fixture()
  f.role('doctor')
  assert.throws(() => f.store.completeDoctorVisit('CT-0001'), /requires today/)
  f.role('nurse')
  for (const value of ['', ' ', null, true, NaN, Infinity, 89, 111, 'abc']) assert.throws(() => f.store.recordTemperature('CT-0001', value))
  f.store.recordTemperature('CT-0001', '98.6')
  assert.throws(() => f.store.recordTemperature('CT-0001', 99), /already/)
  f.role('doctor')
  f.store.completeDoctorVisit('CT-0001', 'Fictional observation')
  assert.throws(() => f.store.completeDoctorVisit('CT-0001'), /already/)
  assert.equal(patient(f.store).medicalNotes.length, 1)
  const reloaded = fixture(f.values.get(STORAGE_KEY))
  assert.deepEqual(reloaded.store.getSnapshot().patients, f.store.getSnapshot().patients)
  assert.ok(hasTemperatureToday(patient(reloaded.store), now))
})
test('three completed calendar days, gaps, fever, admission day and configurable threshold', () => {
  const p = structuredClone(createSeedData(now).patients[0])
  const record = (offset, value = 98.6) => ({ id: String(offset), timestamp: timestampOnDay(daysAgo(offset, now), now), value })
  p.temperatureRecords = [record(0), record(1), record(2)]
  assert.equal(getFeverFreeDays(p, now), 2)
  assert.equal(isDischargeEligible(p, now), false)
  p.temperatureRecords.push(record(3))
  assert.equal(isDischargeEligible(p, now), true)
  p.temperatureRecords = [record(1), record(3), record(4)]
  assert.equal(getFeverFreeDays(p, now), 1)
  p.temperatureRecords = [record(1), record(2), record(3), record(0, 100.4)]
  assert.equal(isDischargeEligible(p, now), false)
  p.temperatureRecords = [record(1), record(2), record(3)]
  assert.equal(isDischargeEligible(p, now, { ...CONFIG, feverThreshold: 98 }), false)
  p.admissionDate = daysAgo(3, now)
  assert.equal(getFeverFreeDays(p, now), 2)
})
test('full capacity, release, admission validation and duplicate bed allocation', () => {
  const f = fixture()
  f.role('administrator')
  assert.throws(() => f.store.admitPatient(admission), /full capacity/)
  f.store.dischargePatient('CT-0001')
  assert.equal(getAvailableBeds(f.store.getSnapshot().patients, f.store.getSnapshot().beds).length, 1)
  for (const input of [{ ...admission, age: '' }, { ...admission, fullName: ' ' }, { ...admission, age: -1 }, { ...admission, admissionDate: '2026-02-30' }, { ...admission, admissionDate: '2026-12-10' }, { ...admission, bedNumber: 2 }]) assert.throws(() => f.store.admitPatient(input))
  const added = f.store.admitPatient(admission)
  assert.equal(added.bedNumber, 1)
  assert.equal(added.roomNumber, 1)
  assert.equal(getAvailableBeds(f.store.getSnapshot().patients, f.store.getSnapshot().beds).length, 0)
})
test('recommendation checks eligibility and discharge revalidates new fever and date rollover', () => {
  const f = fixture()
  f.role('doctor')
  assert.throws(() => f.store.recommendDischarge('CT-0002'), /criterion/)
  f.store.recommendDischarge('CT-0004')
  f.role('nurse')
  f.store.recordTemperature('CT-0004', 100.4)
  f.role('administrator')
  assert.throws(() => f.store.dischargePatient('CT-0004'), /eligibility/)
  f.time(new Date('2026-12-10T12:00:00'))
  assert.throws(() => f.store.dischargePatient('CT-0001'), /eligibility/)
})
test('death requires doctor confirmation, retains bed then releases it and blocks care', () => {
  const f = fixture()
  f.role('administrator')
  assert.throws(() => f.store.recordDeath('CT-0001'), /confirmation/)
  f.role('doctor')
  f.store.confirmDeath('CT-0001')
  assert.equal(patient(f.store).bedNumber, 1)
  assert.equal(patient(f.store).dischargeRecommended, false)
  assert.throws(() => f.store.completeDoctorVisit('CT-0001'), /death confirmation/)
  f.role('nurse')
  assert.throws(() => f.store.recordTemperature('CT-0001', 99), /death confirmation/)
  f.role('administrator')
  f.store.recordDeath('CT-0001')
  assert.equal(patient(f.store).bedNumber, null)
  assert.ok(getMortalityRate(f.store.getSnapshot().patients) > 15)
  assert.throws(() => f.store.recordDeath('CT-0001'), /no longer/)
  f.role('nurse')
  assert.throws(() => f.store.recordTemperature('CT-0075', 98), /no longer/)
  f.role('doctor')
  assert.throws(() => f.store.completeDoctorVisit('CT-0075'), /no longer/)
})
test('corrupted data and duplicate beds recover gracefully', () => {
  for (const raw of ['bad json', 'null', '{}']) {
    const f = fixture(raw)
    assert.equal(f.store.getSnapshot().patients.length, 94)
    assert.match(f.store.getSnapshot().storageWarning, /invalid/)
  }
  const corrupt = createSeedData(now)
  corrupt.patients[1].bedNumber = 1
  assert.match(fixture(JSON.stringify(corrupt)).store.getSnapshot().storageWarning, /invalid/)
})
test('storage failure is atomic and snapshots cannot be mutated', () => {
  const f = fixture()
  const before = f.store.getSnapshot()
  f.storage.setItem = () => { throw new Error('Quota exceeded') }
  f.role('nurse')
  assert.throws(() => f.store.recordTemperature('CT-0001', 98), /could not be saved/)
  assert.equal(f.store.getSnapshot(), before)
  assert.throws(() => { before.patients[0].age = 0 }, TypeError)
})
test('unavailable storage loads safely; reset is persisted and rates handle zero outcomes', () => {
  const store = createHospitalStore({ storage: { getItem() { throw Error() }, setItem() { throw Error() } }, clock: () => now })
  store.initializePersistence()
  assert.match(store.getSnapshot().storageWarning, /unavailable/)
  assert.equal(getMortalityRate([]), null)
  assert.equal(getRecoveryRate([]), null)
  const f = fixture()
  f.role('administrator')
  f.store.dischargePatient('CT-0001')
  f.store.resetDemoData()
  assert.equal(getStatistics(f.store.getSnapshot().patients, f.store.getSnapshot().beds, now).occupiedBeds, 74)
  assert.equal(JSON.parse(f.values.get(STORAGE_KEY)).patients.length, 94)
})
test('calendar days remain correct across daylight saving and year boundaries', () => {
  for (const date of [new Date('2026-03-09T12:00:00'), new Date('2026-11-02T12:00:00'), new Date('2027-01-01T12:00:00')]) {
    const p = createSeedData(date).patients[0]
    assert.equal(getFeverFreeDays(p, date), 5)
    assert.equal(isDischargeEligible(p, date), true)
  }
})
