import OutcomeReviewQueue from '../components/OutcomeReviewQueue'
export default function Discharges() {
  return <><div className="page-heading"><div><p className="eyebrow">PATIENT OUTCOMES</p><h1>Discharges and outcome recording</h1><p>Process doctor recommendations and record medically confirmed deaths. Finalized outcomes release their occupied beds.</p></div></div><OutcomeReviewQueue kind="discharge" /><OutcomeReviewQueue kind="death" /></>
}
