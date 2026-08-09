import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getScenario } from '../data/scenarios'
import { buildEndUserSystem, buildGradingRequest } from '../lib/prompts'
import { parseGradeReport } from '../lib/grading'
import { chat } from '../lib/claudeClient'
import * as storage from '../lib/storage'
import type { ChatMessage, GradeReport } from '../data/types'
import ChatThread from '../components/ChatThread'
import GradeReportView from '../components/GradeReportView'
import KeyGate from '../components/KeyGate'

export default function ScenarioChat() {
  const { id } = useParams()
  const navigate = useNavigate()
  const scenario = getScenario(id ?? '')
  const [messages, setMessages] = useState<ChatMessage[]>(
    () => scenario ? [{ role: 'assistant', content: scenario.openingMessage }] : [],
  )
  const [draft, setDraft] = useState('')
  const [notes, setNotesState] = useState(() => scenario ? storage.getNotes(scenario.id) : '')
  const [phase, setPhase] = useState<'chat' | 'committing' | 'graded'>('chat')
  const [finalAnswer, setFinalAnswer] = useState('')
  const [report, setReport] = useState<GradeReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!scenario) return <h2>Scenario not found</h2>

  async function send() {
    if (!draft.trim() || busy) return
    setBusy(true); setError(null)
    const next: ChatMessage[] = [...messages, { role: 'user', content: draft }]
    try {
      const reply = await chat({
        apiKey: storage.getApiKey()!, model: storage.getModel(),
        system: buildEndUserSystem(scenario!), messages: next,
      })
      setMessages([...next, { role: 'assistant', content: reply }])
      setDraft('')
      storage.setLastScenario(scenario!.id)
    } catch {
      setError('Request failed — your message is preserved.')
    } finally { setBusy(false) }
  }

  async function grade() {
    if (!finalAnswer.trim() || busy) return
    setBusy(true); setError(null)
    const { system, user } = buildGradingRequest(scenario!, messages, finalAnswer)
    try {
      const first = await chat({
        apiKey: storage.getApiKey()!, model: storage.getModel(), system,
        messages: [{ role: 'user', content: user }], maxTokens: 8192,
      })
      let parsed = parseGradeReport(first)
      if (!parsed) {
        const second = await chat({
          apiKey: storage.getApiKey()!, model: storage.getModel(), system,
          messages: [
            { role: 'user', content: user },
            { role: 'assistant', content: first },
            { role: 'user', content: 'Return ONLY the JSON object, no other text.' },
          ], maxTokens: 8192,
        })
        parsed = parseGradeReport(second)
        if (!parsed) {
          setError('Grading came back malformed. Raw feedback: ' + second)
          setBusy(false)
          return
        }
      }
      // Commit the graded state before attempting to persist it: the grading call already
      // succeeded (and was paid for), so a localStorage write failure below must not hide
      // the report or fall into the catch block's generic "Request failed" message.
      setReport(parsed)
      setPhase('graded')
      const saved = storage.saveScenarioResult({
        scenarioId: scenario!.id, gradeReport: parsed,
        transcript: [...messages, { role: 'user', content: finalAnswer }],
        completedAt: new Date().toISOString(),
      })
      if (!saved) {
        setSaveError("Grade shown but couldn't be saved — your browser storage is full or unavailable. Use Export on the Scorecard.")
      }
    } catch {
      setError('Request failed — your message is preserved.')
    } finally { setBusy(false) }
  }

  return (
    <div>
      <h2>Ticket #{String(scenario.number).padStart(3, '0')} — {scenario.title}</h2>
      <div className="card">
        <strong>{scenario.reporter.name}</strong> · {scenario.reporter.dept}
        {scenario.urgency && <span className="chip chip-urgent">🔥 {scenario.urgency}</span>}
        {scenario.twist && <span className="chip chip-warn">🧗 twist</span>}
      </div>
      <KeyGate>
        {phase === 'graded' && report ? (
          <>
            {saveError && <div className="card"><span className="chip chip-urgent">{saveError}</span></div>}
            <GradeReportView report={report}
              onRetry={() => {
                setMessages([{ role: 'assistant', content: scenario.openingMessage }])
                setPhase('chat'); setReport(null); setFinalAnswer(''); setError(null); setSaveError(null)
              }}
              onNext={() => navigate('/scenarios')} />
          </>
        ) : (
          <div style={{ display: 'flex', gap: 14 }}>
            <div style={{ flex: 2 }}>
              <ChatThread messages={messages} reporterName={scenario.reporter.name} />
              {error && <div className="card"><span className="chip chip-urgent">{error}</span>{' '}
                <button className="btn" onClick={phase === 'chat' ? send : grade}>Retry</button></div>}
              {phase === 'chat' ? (
                <div>
                  <label htmlFor="draft">Your message</label>
                  <textarea id="draft" rows={3} value={draft} onChange={e => setDraft(e.target.value)}
                    placeholder="Ask a question, or explain your fix in plain English…" />
                  <p>
                    <button className="btn btn-primary" disabled={busy} onClick={send}>Send</button>{' '}
                    <button className="btn" disabled={busy} onClick={() => setPhase('committing')}>Commit to resolution</button>
                  </p>
                </div>
              ) : (
                <div>
                  <label htmlFor="final">Your diagnosis and explanation to the user</label>
                  <textarea id="final" rows={5} value={finalAnswer} onChange={e => setFinalAnswer(e.target.value)}
                    placeholder="What was wrong, what you did, in words the user understands…" />
                  <p>
                    <button className="btn btn-primary" disabled={busy} onClick={grade}>Submit for grading</button>{' '}
                    <button className="btn" disabled={busy} onClick={() => setPhase('chat')}>Back to chat</button>
                  </p>
                </div>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div className="card">
                <label htmlFor="notes">Your notes</label>
                <textarea id="notes" rows={6} value={notes} onChange={e => {
                  setNotesState(e.target.value)
                  storage.setNotes(scenario.id, e.target.value)
                }} />
              </div>
              <details className="card">
                <summary>Method nudge</summary>
                <ul className="dim">
                  <li>Slice: device vs not-device — which have you ruled out?</li>
                  <li>What changed most recently?</li>
                  <li>Is there a deadline? Workaround before root cause?</li>
                  <li>One app or everything? One place or everywhere?</li>
                </ul>
              </details>
            </div>
          </div>
        )}
      </KeyGate>
    </div>
  )
}
