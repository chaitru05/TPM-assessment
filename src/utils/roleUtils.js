export const ROLE_LABELS = Object.freeze({ nurse: 'Nurse', doctor: 'Doctor', administrator: 'Administrator' })
export const isRole = role => Object.hasOwn(ROLE_LABELS, role)
export const NAVIGATION = Object.freeze({
  nurse: [['/', 'Dashboard', 'dashboard'], ['/patients', 'Patients', 'patients'], ['/temperatures', 'Temperature Records', 'temperature']],
  doctor: [['/', 'Dashboard', 'dashboard'], ['/patients', 'Patients', 'patients'], ['/visits', 'Doctor Visits', 'doctor'], ['/discharge-review', 'Discharge Review', 'discharge'], ['/analytics', 'Analytics', 'analytics']],
  administrator: [['/', 'Dashboard', 'dashboard'], ['/patients', 'Patients', 'patients'], ['/beds', 'Bed Management', 'beds'], ['/discharges', 'Discharges', 'discharge'], ['/analytics', 'Analytics', 'analytics']],
})
const restricted = {
  '/nurse': ['nurse'], '/temperatures': ['nurse'],
  '/doctor': ['doctor'], '/visits': ['doctor'], '/discharge-review': ['doctor'],
  '/admin': ['administrator'], '/beds': ['administrator'], '/discharges': ['administrator'],
  '/analytics': ['doctor', 'administrator'],
}
export function canAccess(role, pathname) {
  if (!isRole(role)) return false
  let decoded
  try { decoded = decodeURIComponent(pathname) } catch { return false }
  const path = decoded.toLowerCase().replace(/\/+$/, '') || '/'
  return !restricted[path] || restricted[path].includes(role)
}
