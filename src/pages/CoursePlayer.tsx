import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getCourse } from '../data/courses'
import { buildQuizGradingRequest } from '../lib/prompts'
import { parseQuizGrade } from '../lib/grading'
import { chat } from '../lib/claudeClient'
import * as storage from '../lib/storage'
import type { QuizGradeReport } from '../data/types'
import KeyGate from '../components/KeyGate'

export default function CoursePlayer() {
  const { id } = useParams()
  const course = getCourse(id ?? '')
  const [screen, setScreen] = useState(0)
  const [mode, setMode] = useState<'screens' | 'quiz' | 'done'>('screens')
  const [qIndex, setQIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [current, setCurrent] = useState<QuizGradeReport | null>(null)
  const [grades, setGrades] = useState<{ prompt: string; report: QuizGradeReport }[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!course) return <h2>Course not found</h2>

  async function submit() {
    if (!answer.trim() || busy) return
    setBusy(true); setError(null)
    const q = course!.quiz[qIndex]
    const { system, user } = buildQuizGradingRequest(q, answer)
    try {
      const first = await chat({
        apiKey: storage.getApiKey()!, model: storage.getModel(), system,
        messages: [{ role: 'user', content: user }], maxTokens: 8192,
      })
      let parsed = parseQuizGrade(first)
      if (!parsed) {
        const second = await chat({
          apiKey: storage.getApiKey()!, model: storage.getModel(), system,
          messages: [
            { role: 'user', content: user },
            { role: 'assistant', content: first },
            { role: 'user', content: 'Return ONLY the JSON object, no other text.' },
          ], maxTokens: 8192,
        })
        parsed = parseQuizGrade(second)
        if (!parsed) { setError('Grading came back malformed: ' + second); setBusy(false); return }
      }
      setCurrent(parsed)
    } catch {
      setError('Request failed — your answer is preserved.')
    } finally { setBusy(false) }
  }

  function nextQuestion() {
    const updated = [...grades, { prompt: course!.quiz[qIndex].prompt, report: current! }]
    setGrades(updated)
    setCurrent(null); setAnswer('')
    if (qIndex + 1 < course!.quiz.length) { setQIndex(qIndex + 1) }
    else {
      storage.saveQuizResult({ courseId: course!.id, grades: updated, completedAt: new Date().toISOString() })
      setMode('done')
    }
  }

  if (mode === 'screens') {
    const s = course.screens[screen]
    const last = screen === course.screens.length - 1
    return (
      <div>
        <h2>{course.title}</h2>
        <p className="mono dim">{course.screens.map((_, i) => (i === screen ? '●' : '○')).join(' ')}</p>
        <div className="card">
          <h3>{s.heading}</h3>
          {s.body}
        </div>
        <button className="btn" disabled={screen === 0} onClick={() => setScreen(screen - 1)}>Back</button>{' '}
        {last
          ? <button className="btn btn-primary" onClick={() => setMode('quiz')}>Start quiz</button>
          : <button className="btn btn-primary" onClick={() => setScreen(screen + 1)}>Next</button>}
      </div>
    )
  }

  if (mode === 'done') {
    return (
      <div>
        <h2>{course.title} — quiz complete</h2>
        {grades.map((g, i) => (
          <div className="card" key={i}>
            <div className="dim">{g.prompt}</div>
            <span className="chip chip-ok">Accuracy {g.report.accuracy.grade}</span>
            <span className="chip chip-ok">Clarity {g.report.clarity.grade}</span>
          </div>
        ))}
        <Link className="btn btn-primary" to="/courses">All courses</Link>
      </div>
    )
  }

  const q = course.quiz[qIndex]
  return (
    <div>
      <h2>{course.title} — quiz {qIndex + 1}/{course.quiz.length}</h2>
      <KeyGate>
        <div className="card"><p>{q.prompt}</p></div>
        {error && <div className="card"><span className="chip chip-urgent">{error}</span>{' '}
          <button className="btn" onClick={submit}>Retry</button></div>}
        {current ? (
          <div className="card">
            <span className="chip chip-ok">Accuracy {current.accuracy.grade}</span>
            <span className="chip chip-ok">Clarity {current.clarity.grade}</span>
            <p>{current.feedback}</p>
            <p className="dim">{current.accuracy.justification} · {current.clarity.justification}</p>
            <button className="btn btn-primary" onClick={nextQuestion}>
              {qIndex + 1 < course.quiz.length ? 'Next question' : 'Finish'}
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="qanswer">Your answer</label>
            <textarea id="qanswer" rows={4} value={answer} onChange={e => setAnswer(e.target.value)} />
            <p><button className="btn btn-primary" disabled={busy} onClick={submit}>Submit answer</button></p>
          </div>
        )}
      </KeyGate>
    </div>
  )
}
