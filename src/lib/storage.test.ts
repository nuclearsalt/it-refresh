import * as storage from './storage'
import type { StoredScenarioResult } from '../data/types'

const result: StoredScenarioResult = {
  scenarioId: 'mac-slow',
  gradeReport: {
    accuracy: { grade: 'A-', justification: 'good' },
    clarity: { grade: 'B', justification: 'some jargon' },
    priority: { grade: 'A', justification: 'workaround first' },
    jargonFlags: [{ quote: 'kill the process', suggestion: 'close the frozen program' }],
    modelAnswer: 'ideal path',
    overallFeedback: 'solid',
  },
  transcript: [{ role: 'assistant', content: 'hi' }],
  completedAt: '2026-08-08T12:00:00Z',
}

beforeEach(() => localStorage.clear())

describe('storage', () => {
  it('api key round-trips and defaults to null', () => {
    expect(storage.getApiKey()).toBeNull()
    storage.setApiKey('sk-test')
    expect(storage.getApiKey()).toBe('sk-test')
  })

  it('model defaults to claude-sonnet-5', () => {
    expect(storage.getModel()).toBe('claude-sonnet-5')
    storage.setModel('claude-opus-5')
    expect(storage.getModel()).toBe('claude-opus-5')
  })

  it('scenario results round-trip and list', () => {
    expect(storage.getScenarioResult('mac-slow')).toBeNull()
    storage.saveScenarioResult(result)
    expect(storage.getScenarioResult('mac-slow')?.gradeReport.accuracy.grade).toBe('A-')
    expect(storage.listScenarioResults()).toHaveLength(1)
  })

  it('notes and last-scenario round-trip', () => {
    expect(storage.getNotes('mac-slow')).toBe('')
    storage.setNotes('mac-slow', 'fan loud')
    expect(storage.getNotes('mac-slow')).toBe('fan loud')
    storage.setLastScenario('mac-slow')
    expect(storage.getLastScenario()).toBe('mac-slow')
  })

  it('exportAll/importAll round-trips everything', () => {
    storage.setApiKey('sk-test')
    storage.saveScenarioResult(result)
    const blob = storage.exportAll()
    localStorage.clear()
    storage.importAll(blob)
    expect(storage.getApiKey()).toBe('sk-test')
    expect(storage.getScenarioResult('mac-slow')).not.toBeNull()
  })

  it('importAll rejects invalid payloads', () => {
    expect(() => storage.importAll('not json')).toThrow()
    expect(() => storage.importAll('{"evil":"x"}')).toThrow()
  })

  it('importAll replaces existing state, not merges', () => {
    storage.setApiKey('old-key')
    storage.setNotes('mac-slow', 'original note')
    const backup = storage.exportAll()
    storage.setNotes('other-scenario', 'extra note')
    storage.importAll(backup)
    expect(storage.getApiKey()).toBe('old-key')
    expect(storage.getNotes('mac-slow')).toBe('original note')
    expect(storage.getNotes('other-scenario')).toBe('')
  })

  it('importAll does not clear data on invalid payload', () => {
    storage.setNotes('mac-slow', 'important data')
    expect(() => storage.importAll('{"evil":"x"}')).toThrow()
    expect(storage.getNotes('mac-slow')).toBe('important data')
  })

  it('clearAll removes only itr: keys', () => {
    storage.setApiKey('sk-test')
    localStorage.setItem('other-app', 'keep')
    storage.clearAll()
    expect(storage.getApiKey()).toBeNull()
    expect(localStorage.getItem('other-app')).toBe('keep')
  })
})
