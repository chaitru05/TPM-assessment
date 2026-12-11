import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useHospital } from '../context/useHospital.js'
import Modal from './Modal'

export default function ResetDemoData() {
  const { role, resetDemoData } = useHospital()
  const [open, setOpen] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  if (role !== 'administrator') return null
  function close() { setOpen(false); setConfirmed(false); setError('') }
  function reset(event) {
    event.preventDefault()
    if (!confirmed) return
    try {
      resetDemoData()
      toast.dismiss()
      toast.success('Demo data restored. All 74 beds are occupied again.')
      close()
    } catch (failure) {
      setError(failure.message)
      toast.error(failure.message)
    }
  }
  return <>
    <section className="panel reset-panel" aria-labelledby="reset-heading"><div><h2 id="reset-heading">Demo data</h2><p>Restore the original fictional dataset for a fresh walkthrough.</p></div><button type="button" className="button button-danger-outline" onClick={() => setOpen(true)}><RotateCcw size={17} aria-hidden="true" />Reset Demo Data</button></section>
    {open && <Modal title="Reset demo data?" onClose={close}><form onSubmit={reset}>
      <p>This replaces all saved patient records, temperatures, visits, notes, admissions and outcomes in this browser with the original fictional dataset.</p>
      <ul className="reset-summary"><li>74 admitted patients and 74 occupied beds.</li><li>17 recovered and 3 deceased historical patients.</li><li>Demo dates regenerated relative to today.</li></ul>
      <p className="field-help">Your selected role is preserved. This action cannot be undone.</p>
      <label className="confirmation-check"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />I understand that all current demo patient changes will be replaced.</label>
      <p className="form-error" role="alert">{error}</p>
      <div className="modal-actions"><button type="button" className="button button-secondary" onClick={close}>Cancel</button><button type="submit" className="button button-danger" disabled={!confirmed}>Reset demo data</button></div>
    </form></Modal>}
  </>
}
