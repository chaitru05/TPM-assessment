import { useState, useSyncExternalStore } from 'react'
import { createSessionStore } from './sessionStore.js'
import { SessionContext } from './useSession.js'

export default function SessionProvider({ children }) {
  const [store] = useState(() => createSessionStore({
    getItem: key => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
    removeItem: key => window.localStorage.removeItem(key),
  }))
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return <SessionContext.Provider value={{ ...snapshot, ...store }}>{children}</SessionContext.Provider>
}
