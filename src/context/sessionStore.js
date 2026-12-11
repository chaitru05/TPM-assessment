import { isRole } from '../utils/roleUtils.js'

export const ROLE_STORAGE_KEY = 'caretrack.role.v1'
export function createSessionStore(storage) {
  let snapshot
  try {
    const saved = storage.getItem(ROLE_STORAGE_KEY)
    snapshot = { role: isRole(saved) ? saved : null, warning: saved !== null && !isRole(saved) ? 'The saved role was invalid. Please choose a role.' : null }
  } catch {
    snapshot = { role: null, warning: 'Browser storage is unavailable. Your selected role will last only for this session.' }
  }
  snapshot = Object.freeze(snapshot)
  const listeners = new Set()
  function selectRole(role) {
    if (role !== null && !isRole(role)) throw new Error('Select a valid CareTrack role.')
    let warning = null
    try {
      if (role === null) storage.removeItem(ROLE_STORAGE_KEY)
      else storage.setItem(ROLE_STORAGE_KEY, role)
    } catch {
      warning = role === null
        ? 'Signed out for this session. Browser storage could not be cleared; a saved role may return after refresh.'
        : 'Your role is active for this session, but could not be saved for refresh.'
    }
    snapshot = Object.freeze({ role, warning })
    listeners.forEach(listener => listener())
  }
  return {
    getSnapshot: () => snapshot,
    getRole: () => snapshot.role,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    selectRole,
    logout: () => selectRole(null),
  }
}
