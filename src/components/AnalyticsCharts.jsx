import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getDailyTaskData } from '../utils/facilityUtils.js'
import EmptyState from './EmptyState'

export default function AnalyticsCharts({ statistics }) {
  const outcomes = [{ name: 'Recovered', value: statistics.recovered, color: '#16A34A' }, { name: 'Deceased', value: statistics.deceased, color: '#DC2626' }]
  return <div className="analytics-charts">
    <section className="panel"><div className="panel-heading"><h2>Recovery versus mortality</h2></div>
      {statistics.resolvedCases ? <div className="analytics-chart" role="img" aria-label={statistics.recovered + ' recovered and ' + statistics.deceased + ' deceased among resolved cases.'}><ResponsiveContainer width="100%" height="100%"><PieChart accessibilityLayer><Pie data={outcomes} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="78%" paddingAngle={2} isAnimationActive={false}>{outcomes.map(item => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip formatter={value => [value, 'Patients']} /><Legend /></PieChart></ResponsiveContainer></div> : <EmptyState title="No resolved cases" description="Recovery and mortality rates are N/A until an outcome is finalized." />}
      <p className="chart-note">Resolved cases only. Active patients are excluded from outcome rates.</p>
    </section>
    <section className="panel"><div className="panel-heading"><h2>Daily task completion</h2></div>
      {statistics.activePatients ? <div className="analytics-chart" role="img" aria-label={'Of ' + statistics.activePatients + ' active patients, ' + statistics.temperaturesToday + ' have temperatures and ' + statistics.visitsToday + ' have doctor visits recorded today.'}><ResponsiveContainer width="100%" height="100%"><BarChart data={getDailyTaskData(statistics)} margin={{ top: 20, right: 20, left: 0, bottom: 8 }} accessibilityLayer><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis allowDecimals={false} domain={[0, statistics.activePatients]} /><Tooltip /><Legend /><Bar dataKey="completed" name="Completed" stackId="tasks" fill="#2563EB" isAnimationActive={false} /><Bar dataKey="pending" name="Pending" stackId="tasks" fill="#CBD5E1" isAnimationActive={false} /></BarChart></ResponsiveContainer></div> : <EmptyState title="No active patients" description="Daily completion rates are N/A when no patients are admitted." />}
      <p className="chart-note">Counts for currently active patients on the current local calendar day.</p>
    </section>
  </div>
}
