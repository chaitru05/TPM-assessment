import test from 'node:test'
import assert from 'node:assert/strict'
import { createHospitalStore } from '../src/context/hospitalStore.js'
import { createSeedData } from '../src/data/seedData.js'
import { filterAdminPatients, pendingOutcomes, outcomeBlockReason } from '../src/utils/adminUtils.js'
import { getStatistics } from '../src/utils/analyticsUtils.js'
import { getAvailableBeds } from '../src/utils/patientUtils.js'
const now = new Date('2026-12-09T12:00:00')
const input = { fullName: 'Fictional New Patient', age: '30', gender: 'Other', admissionDate: '2026-12-09', bedNumber: '1' }
function fixture() {
  let role = 'administrator'
  const values = new Map()
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const store = createHospitalStore({ storage, getRole: () => role, clock: () => now })
  return { store, storage, role: next => { role = next } }
}
function statistics(store) {
  const data = store.getSnapshot()
  return getStatistics(data.patients, data.beds, now)
}
test('administrator directory separates active, recovered and deceased records', () => {
  const { patients } = createSeedData(now)
  assert.equal(filterAdminPatients(patients).length, 74)
  assert.equal(filterAdminPatients(patients, '', 'recovered').length, 17)
  assert.equal(filterAdminPatients(patients, '', 'deceased').length, 3)
  assert.equal(filterAdminPatients(patients, '', 'all').length, 94)
  assert.equal(filterAdminPatients(patients, '  AVERY ASHFORD  ')[0].id, 'CT-0001')
  assert.equal(filterAdminPatients(patients, 'CT-0075', 'recovered').length, 1)
  assert.equal(filterAdminPatients(patients, 'room null', 'all').length, 0)
})
test('discharge releases the bed, updates outcomes, permits admission and persists both', () => {
  const f = fixture()
  assert.throws(() => f.store.admitPatient(input), /full capacity/)
  const discharged = f.store.dischargePatient('CT-0001')
  assert.equal(discharged.status, 'discharged')
  assert.equal(discharged.finalOutcome, 'recovered')
  assert.equal(discharged.dischargeDate, now.toISOString())
  assert.equal(discharged.outcomeDate, now.toISOString())
  assert.equal(discharged.bedNumber, null)
  assert.equal(discharged.roomNumber, null)
  assert.equal(statistics(f.store).occupiedBeds, 73)
  assert.equal(statistics(f.store).availableBeds, 1)
  assert.equal(statistics(f.store).recovered, 18)
  assert.equal(statistics(f.store).recoveryRate, 18 / 21 * 100)
  const admitted = f.store.admitPatient(input)
  assert.equal(admitted.bedNumber, 1)
  assert.equal(admitted.roomNumber, 1)
  assert.equal(admitted.age, 30)
  assert.notEqual(admitted.id, discharged.id)
  assert.equal(admitted.status, 'admitted')
  assert.equal(statistics(f.store).availableBeds, 0)
  assert.equal(statistics(f.store).occupiedBeds, 74)
  assert.throws(() => f.store.admitPatient(input), /full capacity/)
  const reloaded = createHospitalStore({ storage: f.storage, clock: () => now })
  assert.deepEqual(reloaded.getSnapshot().patients, f.store.getSnapshot().patients)
})
test('admission rejects invalid required fields and duplicate beds while capacity remains', () => {
  const f = fixture()
  f.store.dischargePatient('CT-0001')
  f.store.dischargePatient('CT-0009')
  const invalid = [
    { fullName: '' }, { fullName: '   ' }, { age: '' }, { age: ' ' }, { age: null },
    { age: true }, { age: [] }, { age: -1 }, { age: 121 }, { age: 10.5 },
    { age: Infinity }, { age: 'NaN' }, { gender: '' }, { gender: 'Invalid' },
    { admissionDate: '' }, { admissionDate: '2026-02-30' }, { admissionDate: '2026-12-10' },
    { bedNumber: '' }, { bedNumber: 2 }, { bedNumber: 75 }, { bedNumber: 1.5 },
  ]
  const before = f.store.getSnapshot()
  for (const override of invalid) assert.throws(() => f.store.admitPatient({ ...input, ...override }))
  assert.equal(f.store.getSnapshot(), before)
  f.store.admitPatient(input)
  assert.equal(statistics(f.store).availableBeds, 1)
  assert.throws(() => f.store.admitPatient(input), /available bed/)
  const second = f.store.admitPatient({ ...input, bedNumber: 9 })
  assert.equal(second.bedNumber, 9)
  assert.equal(statistics(f.store).occupiedBeds, 74)
})
test('outcome controls reject missing recommendations, stale eligibility and repeated finalization', () => {
  const f = fixture()
  const patients = f.store.getSnapshot().patients
  assert.match(outcomeBlockReason(patients[3], 'discharge', now), /recommendation/)
  assert.throws(() => f.store.dischargePatient('CT-0004'), /recommendation/)
  f.role('nurse')
  f.store.recordTemperature('CT-0001', 101)
  f.role('administrator')
  assert.match(outcomeBlockReason(f.store.getSnapshot().patients[0], 'discharge', now), /fever/)
  assert.throws(() => f.store.dischargePatient('CT-0001'), /eligibility/)
  f.store.dischargePatient('CT-0009')
  assert.throws(() => f.store.dischargePatient('CT-0009'), /no longer/)
  assert.match(outcomeBlockReason(f.store.getSnapshot().patients[8], 'discharge', now), /finalized/)
})
test('death must be confirmed by a doctor, then releases the bed and updates mortality', () => {
  const f = fixture()
  assert.throws(() => f.store.recordDeath('CT-0001'), /confirmation/)
  assert.match(outcomeBlockReason(f.store.getSnapshot().patients[0], 'death', now), /confirmation/)
  f.role('doctor')
  f.store.confirmDeath('CT-0001')
  assert.throws(() => f.store.recordDeath('CT-0001'), /requires/)
  assert.equal(statistics(f.store).occupiedBeds, 74)
  assert.equal(pendingOutcomes(f.store.getSnapshot().patients, 'death').length, 1)
  f.role('administrator')
  const result = f.store.recordDeath('CT-0001')
  assert.equal(result.status, 'deceased')
  assert.equal(result.finalOutcome, 'deceased')
  assert.equal(result.outcomeDate, now.toISOString())
  assert.equal(result.dischargeDate, null)
  assert.equal(result.bedNumber, null)
  assert.equal(result.roomNumber, null)
  assert.equal(statistics(f.store).mortalityRate, 4 / 21 * 100)
  assert.equal(statistics(f.store).deceased, 4)
  assert.equal(statistics(f.store).availableBeds, 1)
  assert.equal(pendingOutcomes(f.store.getSnapshot().patients, 'death').length, 0)
  assert.equal(filterAdminPatients(f.store.getSnapshot().patients, '', 'deceased').length, 4)
  f.store.admitPatient(input)
  assert.equal(statistics(f.store).occupiedBeds, 74)
})
test('pending queues exclude resolved patients and split recommendation and death records', () => {
  const f = fixture()
  const initial = pendingOutcomes(f.store.getSnapshot().patients, 'discharge').length
  f.role('doctor')
  f.store.confirmDeath('CT-0001')
  assert.equal(pendingOutcomes(f.store.getSnapshot().patients, 'discharge').length, initial - 1)
  assert.equal(pendingOutcomes(f.store.getSnapshot().patients, 'death').length, 1)
  assert.equal(pendingOutcomes(f.store.getSnapshot().patients).length, initial)
  f.role('administrator')
  f.store.recordDeath('CT-0001')
  assert.equal(pendingOutcomes(f.store.getSnapshot().patients).length, initial - 1)
})
test('storage failures do not partially finalize outcomes or allocate beds', () => {
  const f = fixture()
  f.store.dischargePatient('CT-0001')
  f.role('doctor')
  f.store.confirmDeath('CT-0002')
  f.role('administrator')
  const before = f.store.getSnapshot()
  f.storage.setItem = () => { throw new Error('Storage full') }
  assert.throws(() => f.store.admitPatient(input), /could not be saved/)
  assert.throws(() => f.store.dischargePatient('CT-0009'), /could not be saved/)
  assert.throws(() => f.store.recordDeath('CT-0002'), /could not be saved/)
  assert.equal(f.store.getSnapshot(), before)
  assert.equal(getAvailableBeds(before.patients, before.beds).length, 1)
})
