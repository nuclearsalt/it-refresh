import { useState } from 'react'
import { Link } from 'react-router-dom'
import { scenarios } from '../data/scenarios'
import { getScenarioResult } from '../lib/storage'
import type { Domain } from '../data/types'

const FILTERS: { label: string; domain: Domain | null }[] = [
  { label: 'All', domain: null }, { label: 'Mac', domain: 'mac' },
  { label: 'Network', domain: 'network' }, { label: 'Workspace', domain: 'workspace' },
]

export default function ScenarioList() {
  const [filter, setFilter] = useState<Domain | null>(null)
  const visible = scenarios.filter(s => !filter || s.domain === filter)
  return (
    <div>
      <h2>Scenarios</h2>
      <p>
        {FILTERS.map(f => (
          <button key={f.label} className={`btn ${filter === f.domain ? 'btn-primary' : ''}`}
            onClick={() => setFilter(f.domain)} style={{ marginRight: 6 }}>{f.label}</button>
        ))}
      </p>
      {visible.map(s => {
        const r = getScenarioResult(s.id)
        return (
          <div className="card" key={s.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>
              <Link to={`/scenario/${s.id}`}>
                <strong>#{String(s.number).padStart(3, '0')} {s.title}</strong>
              </Link>
              <span className="dim"> · {s.reporter.name}, {s.reporter.dept}</span>
            </span>
            <span>
              {s.urgency && <span className="chip chip-urgent">🔥 {s.urgency}</span>}
              {s.twist && <span className="chip chip-warn">🧗 basic steps won&rsquo;t fix it</span>}
              {r
                ? <span className="chip chip-ok">{r.gradeReport.accuracy.grade} / {r.gradeReport.clarity.grade}</span>
                : <span className="chip">not attempted</span>}
            </span>
          </div>
        )
      })}
    </div>
  )
}
