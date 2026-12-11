import { lazy, Suspense } from 'react'
import { Users, BedDouble, HeartPulse, ClipboardCheck, Thermometer, Stethoscope, Activity, AlertTriangle } from 'lucide-react'
import { useHospital } from '../context/useHospital.js'
import { BENCHMARKS, formatRate, exceedsMortalityBenchmark } from '../utils/facilityUtils.js'
import StatCard from '../components/StatCard'

const AnalyticsCharts = lazy(() => import('../components/AnalyticsCharts'))
export default function Analytics() {
  const { statistics: s } = useHospital()
  const counts = [
    ['Total patients treated', s.totalPatients, 'All admitted and historical records', Users],
    ['Active patients', s.activePatients, 'Currently admitted', Users],
    ['Recovered patients', s.recovered, 'Finalized recovered outcomes', HeartPulse],
    ['Deceased patients', s.deceased, 'Finalized deceased outcomes', Activity],
    ['Total resolved cases', s.resolvedCases, 'Recovered + deceased', ClipboardCheck],
  ]
  const rates = [
    ['Recovery rate', s.recoveryRate, 'Recovered / resolved cases', HeartPulse],
    ['Mortality rate', s.mortalityRate, 'Deceased / resolved cases', Activity],
    ['Bed occupancy rate', s.occupancyRate, s.occupiedBeds + ' occupied / ' + s.capacity + ' beds', BedDouble],
    ['Temperature completion', s.temperatureCompletionRate, s.temperaturesToday + ' / ' + s.activePatients + ' active patients today', Thermometer],
    ['Doctor visit completion', s.doctorVisitCompletionRate, s.visitsToday + ' / ' + s.activePatients + ' active patients today', Stethoscope],
  ]
  return <>
    <div className="page-heading"><div><p className="eyebrow">TREATMENT AND FACILITY PERFORMANCE</p><h1>Analytics</h1><p>Current outcomes, capacity and daily care completion from shared patient records.</p></div></div>
    {exceedsMortalityBenchmark(s) && <div className="mortality-warning" role="alert"><AlertTriangle size={22} aria-hidden="true" /><p>Mortality rate exceeds the expected 15% benchmark. Treatment performance requires review.</p></div>}
    <div className="benchmark-strip"><span>Expected recovery rate: <strong>{BENCHMARKS.recovery}%</strong></span><span>Expected mortality rate: <strong>{BENCHMARKS.mortality}%</strong></span><span>Prototype benchmarks</span></div>
    <section className="stats-grid analytics-stats" aria-label="Patient counts">{counts.map(([label, value, description, Icon]) => <StatCard key={label} label={label} value={value} description={description} icon={<Icon size={20} />} />)}</section>
    <section className="stats-grid analytics-stats" aria-label="Performance rates">{rates.map(([label, value, description, Icon]) => <StatCard key={label} label={label} value={formatRate(value)} description={description} icon={<Icon size={20} />} />)}</section>
    <Suspense fallback={<p role="status">Loading analytics charts...</p>}><AnalyticsCharts statistics={s} /></Suspense>
    <section className="panel metric-definitions"><h2>How these metrics are calculated</h2><p>Recovery and mortality divide finalized outcomes by total resolved cases. Occupancy divides occupied beds by facility capacity. Daily completion divides active patients with the recorded task by all active patients. Rates are multiplied by 100; a zero denominator displays N/A.</p><p>These are current snapshots, not historical trends. Daily totals change when patients leave active care or the local date changes.</p></section>
  </>
}
