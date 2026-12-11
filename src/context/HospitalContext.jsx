import { useEffect, useState, useSyncExternalStore } from 'react'
import { useSession } from './useSession.js'
import { HospitalContext } from './useHospital.js'
import { createHospitalStore } from './hospitalStore.js'
import * as patientUtils from '../utils/patientUtils.js'
import { getStatistics, getMortalityRate, getRecoveryRate } from '../utils/analyticsUtils.js'

// Session and hospital stores remain mounted independently of route changes.
export default function HospitalProvider({ children }) {
  const { role, getRole } = useSession()

  const [store] = useState(() => createHospitalStore({
    storage: {
      getItem: key => window.localStorage.getItem(key),
      setItem: (key, value) => window.localStorage.setItem(key, value),
    },
    getRole,
  }))
  const data = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    store.initializePersistence()
    const timer = setInterval(() => setNow(new Date()), 30000)
    const refreshClock = () => setNow(new Date())
    window.addEventListener('focus', refreshClock)
    return () => { clearInterval(timer); window.removeEventListener('focus', refreshClock) }
  }, [store])
  const value = {
    ...data, ...store, role, config: patientUtils.CONFIG,
    statistics: getStatistics(data.patients, data.beds, now),
    hasTemperatureToday: patient => patientUtils.hasTemperatureToday(patient),
    hasDoctorVisitToday: patient => patientUtils.hasDoctorVisitToday(patient),
    getFeverFreeDays: patient => patientUtils.getFeverFreeDays(patient),
    isDischargeEligible: patient => patientUtils.isDischargeEligible(patient),
    getAvailableBeds: () => patientUtils.getAvailableBeds(data.patients, data.beds),
    getOccupiedBeds: () => patientUtils.getOccupiedBeds(data.patients, data.beds),
    getMortalityRate: () => getMortalityRate(data.patients),
    getRecoveryRate: () => getRecoveryRate(data.patients),
  }
  return <HospitalContext.Provider value={value}>{children}</HospitalContext.Provider>
}
