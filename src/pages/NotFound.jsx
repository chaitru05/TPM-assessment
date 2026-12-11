import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import EmptyState from '../components/EmptyState'

export default function NotFound() {
  return <section className="panel"><EmptyState icon={<SearchX size={30} aria-hidden="true" />} title="404 — Page not found" description="This address does not match a CareTrack page."><Link className="button button-primary" to="/">Back to overview</Link></EmptyState></section>
}
