import { Link } from 'react-router-dom'
import { scenarios, getScenario } from '../data/scenarios'
import { courses } from '../data/courses'
import * as storage from '../lib/storage'
import { weakAreas } from '../lib/rollup'

export default function Dashboard() {
  const results = storage.listScenarioResults()
  const quizzesDone = courses.filter(c => storage.getQuizResult(c.id)).length
  const last = storage.getLastScenario()
  const lastScenario = last ? getScenario(last) : undefined
  const weak = weakAreas(results, scenarios).slice(0, 3)
  return (
    <div>
      <h2>Dashboard</h2>
      {lastScenario && (
        <div className="card">
          <strong>Continue where you left off</strong>
          <div className="dim">#{String(lastScenario.number).padStart(3, '0')} {lastScenario.title}</div>
          <Link className="btn btn-primary" to={`/scenario/${lastScenario.id}`}>Resume →</Link>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10 }}>
        <div className="card" style={{ flex: 1 }}>🎫 Scenarios<br /><strong>{results.length} / {scenarios.length} done</strong></div>
        <div className="card" style={{ flex: 1 }}>📚 Courses<br /><strong>{quizzesDone} / {courses.length} done</strong></div>
        <div className="card" style={{ flex: 1 }}>🔑 API key<br />
          {storage.getApiKey()
            ? <span className="chip chip-ok">✓ set</span>
            : <Link to="/settings"><span className="chip chip-urgent">✗ missing</span></Link>}
        </div>
      </div>
      {weak.length > 0 && (
        <div className="card">
          <strong>Weak areas</strong>
          <ul>{weak.map(w => <li key={w.label}>{w.label} — {w.avgPoints.toFixed(1)} pts</li>)}</ul>
        </div>
      )}
    </div>
  )
}
