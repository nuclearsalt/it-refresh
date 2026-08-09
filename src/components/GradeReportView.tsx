import type { GradeReport } from '../data/types'

function Axis({ label, grade, justification }: { label: string; grade: string; justification: string }) {
  return (
    <div className="card" style={{ flex: 1, textAlign: 'center' }}>
      <div className="dim">{label}</div>
      <div style={{ fontSize: '1.6em', fontWeight: 700 }}>{grade}</div>
      <div className="dim">{justification}</div>
    </div>
  )
}

export default function GradeReportView({ report, onRetry, onNext }: {
  report: GradeReport; onRetry: () => void; onNext: () => void
}) {
  return (
    <div>
      <div style={{ display: 'flex', gap: 10 }}>
        <Axis label="Accuracy" grade={report.accuracy.grade} justification={report.accuracy.justification} />
        <Axis label="Clarity" grade={report.clarity.grade} justification={report.clarity.justification} />
        {report.priority && <Axis label="Priority handling" grade={report.priority.grade} justification={report.priority.justification} />}
      </div>
      {report.jargonFlags.length > 0 && (
        <div className="card">
          <strong>Jargon flagged</strong>
          <ul>{report.jargonFlags.map((f, i) => (
            <li key={i}>&ldquo;{f.quote}&rdquo; → <em>{f.suggestion}</em></li>
          ))}</ul>
        </div>
      )}
      <div className="card"><strong>Model answer</strong><p>{report.modelAnswer}</p></div>
      <div className="card"><strong>Feedback</strong><p>{report.overallFeedback}</p></div>
      <button className="btn" onClick={onRetry}>Retry scenario</button>{' '}
      <button className="btn btn-primary" onClick={onNext}>All scenarios</button>
    </div>
  )
}
