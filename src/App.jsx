import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RoleGuard from './components/RoleGuard'

import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import PatientProfile from './pages/PatientProfile'
import NurseDashboard from './pages/NurseDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import Discharges from './pages/Discharges'
import Analytics from './pages/Analytics'
import BedManagement from './pages/BedManagement'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<RoleGuard />}>
          <Route element={<Layout />}>
            <Route element={<RoleGuard checkPermission />}>
              <Route index element={<Dashboard />} />
              <Route path="patients" element={<Patients />} />
              <Route path="patients/:patientId" element={<PatientProfile />} />
              <Route path="nurse" element={<NurseDashboard />} />
              <Route path="temperatures" element={<NurseDashboard />} />
              <Route path="doctor" element={<DoctorDashboard />} />
              <Route path="visits" element={<DoctorDashboard />} />
              <Route path="admin" element={<Dashboard />} />
              <Route path="discharge-review" element={<DoctorDashboard dischargeReview />} />
              <Route path="discharges" element={<Discharges />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="beds" element={<BedManagement />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
