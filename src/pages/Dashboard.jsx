import { useSession } from '../context/useSession.js'
import NurseDashboard from './NurseDashboard'
import DoctorDashboard from './DoctorDashboard'
import AdminDashboard from './AdminDashboard'

export default function Dashboard() {
  const { role } = useSession()
  if (role === 'nurse') return <NurseDashboard />
  if (role === 'doctor') return <DoctorDashboard />
  return <AdminDashboard />
}
