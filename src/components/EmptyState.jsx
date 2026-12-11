import { ClipboardList } from 'lucide-react'

export default function EmptyState({ title = 'Nothing to display yet', description, icon = <ClipboardList size={28} aria-hidden="true" />, children }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><h2>{title}</h2><p>{description}</p>{children}</div>
}
