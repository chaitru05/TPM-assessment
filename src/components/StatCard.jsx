export default function StatCard({ label, value = '—', description, icon }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><div className="stat-value">{value}</div><p>{description}</p></article>
}
