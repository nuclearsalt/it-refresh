import { useState } from 'react'
import { scenarios } from '../data/scenarios'
import { courses } from '../data/courses'
import * as storage from '../lib/storage'

export default function Scorecard() {
  const [backup, setBackup] = useState('')
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const results = storage.listScenarioResults()

  function download() {
    const blob = new Blob([storage.exportAll()], { type: 'application/json' })
    const a = document.createElement('a')
    const url = URL.createObjectURL(blob)
    a.href = url
    a.download = 'it-refresh-progress.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <div>
      <h2>Scorecard</h2>
      {results.length === 0 && <p className="dim">No graded scenarios yet.</p>}
      {results.map(r => {
        const s = scenarios.find(x => x.id === r.scenarioId)
        const g = r.gradeReport
        return (
          <div className="card" key={r.scenarioId}>
            <strong>{s?.title ?? r.scenarioId}</strong>
            <span className="chip">Accuracy <strong>{g.accuracy.grade}</strong></span>
            <span className="chip">Clarity <strong>{g.clarity.grade}</strong></span>
            {g.priority && <span className="chip">Priority <strong>{g.priority.grade}</strong></span>}
          </div>
        )
      })}
      <h3>Course quizzes</h3>
      {courses.map(c => {
        const q = storage.getQuizResult(c.id)
        return (
          <div className="card" key={c.id}>
            <strong>{c.title}</strong>{' '}
            {q
              ? q.grades.map((g, i) => <span className="chip chip-ok" key={i}>{g.report.accuracy.grade}/{g.report.clarity.grade}</span>)
              : <span className="chip">not taken</span>}
          </div>
        )
      })}
      <h3>Backup</h3>
      <div className="card">
        <button className="btn" onClick={download}>Export progress</button>
      </div>
      <div className="card">
        <label htmlFor="backup">Paste backup JSON</label>
        <textarea id="backup" rows={4} value={backup} onChange={e => setBackup(e.target.value)} />
        <p>
          <button className="btn" onClick={() => {
            try { storage.importAll(backup); setImportMsg('Imported ✓') }
            catch (err) { setImportMsg((err as Error).message) }
          }}>Import</button>
          {importMsg && <span className="chip">{importMsg}</span>}
        </p>
      </div>
    </div>
  )
}
