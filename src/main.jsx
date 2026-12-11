import { Toaster } from 'react-hot-toast'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import HospitalProvider from './context/HospitalContext.jsx'
import SessionProvider from './context/SessionContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode><SessionProvider><HospitalProvider><App /><Toaster position="top-right" toastOptions={{ duration: 4500, className: "care-toast", success: { duration: 4500 }, error: { duration: 6000 } }} /></HospitalProvider></SessionProvider></StrictMode>,
)
