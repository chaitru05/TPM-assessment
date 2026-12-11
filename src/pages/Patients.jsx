import { useHospital } from '../context/useHospital.js'
import DoctorDirectory from '../components/DoctorDirectory'
import PatientDirectory from '../components/PatientDirectory'
import AdminPatientDirectory from '../components/AdminPatientDirectory'
import AdmissionControl from '../components/AdmissionControl'

export default function Patients() {
  const { role } = useHospital()
  return <><div className="page-heading"><div><p className="eyebrow">SHARED PATIENT DIRECTORY</p><h1>Patients</h1><p>{role === 'administrator' ? 'Manage admissions and review active, recovered and deceased patients.' : 'View admitted patients, daily temperatures and doctor visit status.'}</p></div></div>{role === 'administrator' ? <><AdmissionControl /><AdminPatientDirectory /></> : role === 'doctor' ? <DoctorDirectory /> : <PatientDirectory />}</>
}
