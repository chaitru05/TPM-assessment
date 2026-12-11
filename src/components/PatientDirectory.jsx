import { useState } from 'react'
import { Search } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import { filterNursePatients } from '../utils/nurseUtils.js'
import PatientTable from './PatientTable'
import TemperatureModal from './TemperatureModal'

export default function PatientDirectory() {
  const { patients, role, config } = useHospital()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const filtered = filterNursePatients(patients, search, filter, new Date(), config)
  return <>
    <section className="panel">
      <div className="panel-heading"><h2>Admitted patients</h2><span className="field-help" role="status">{filtered.length} patients</span></div>
      <div className="table-toolbar">
        <div className="search-field"><label className="field-label" htmlFor="patient-search">Search patients</label><div className="search-input"><Search size={18} aria-hidden="true" /><input id="patient-search" className="input" type="search" placeholder="Name, patient ID, room or bed" value={search} onChange={event => setSearch(event.target.value)} /></div></div>
        <div className="filter-field"><label className="field-label" htmlFor="temperature-filter">Today's temperature</label><select id="temperature-filter" className="select" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All patients</option><option value="pending">Pending temperature</option><option value="recorded">Temperature recorded</option><option value="fever">Fever</option><option value="normal">Normal temperature</option></select></div>
        {(search || filter !== 'all') && <button type="button" className="button button-secondary" onClick={() => { setSearch(''); setFilter('all') }}>Clear filters</button>}
      </div>
      <PatientTable patients={filtered} onRecord={role === 'nurse' ? setSelectedId : undefined} />
    </section>
    {selectedId && role === 'nurse' && <TemperatureModal key={selectedId} patientId={selectedId} onClose={() => setSelectedId(null)} />}
  </>
}
