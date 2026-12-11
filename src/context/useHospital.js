import { createContext, useContext } from 'react'
export const HospitalContext = createContext(null)
export function useHospital() {
  const context = useContext(HospitalContext)
  if (!context) throw new Error('useHospital requires HospitalProvider.')
  return context
}
