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

  it('exportAll excludes the apiKey and model, but other data round-trips', () => {
    storage.setApiKey('sk-test')
    storage.setModel('claude-opus-5')
    storage.saveScenarioResult(result)
    const blob = storage.exportAll()
    expect(blob).not.toContain('sk-test')
    const parsed = JSON.parse(blob) as { data: Record<string, string> }
    expect(parsed.data['itr:apiKey']).toBeUndefined()
    expect(parsed.data['itr:model']).toBeUndefined()
    localStorage.clear()
    storage.importAll(blob)
    expect(storage.getApiKey()).toBeNull()
    expect(storage.getScenarioResult('mac-slow')).not.toBeNull()
  })

  it('importAll preserves the currently-set apiKey and model instead of clobbering them', () => {
    storage.setApiKey('local-machine-key')
    storage.setModel('claude-haiku-4-5-20251001')
    storage.saveScenarioResult(result)
    const backupWithResult = storage.exportAll() // backup never contains apiKey/model
    storage.importAll(backupWithResult)
    expect(storage.getApiKey()).toBe('local-machine-key')
    expect(storage.getModel()).toBe('claude-haiku-4-5-20251001')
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

  it('write failures are caught and return false instead of throwing', () => {
    expect(storage.saveScenarioResult(result)).toBe(true)
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota exceeded', 'QuotaExceededError')
    })
    try {
      expect(() => storage.saveScenarioResult(result)).not.toThrow()
      expect(storage.saveScenarioResult(result)).toBe(false)
      expect(() => storage.setNotes('mac-slow', 'x')).not.toThrow()
      expect(storage.setNotes('mac-slow', 'x')).toBe(false)
      expect(storage.setApiKey('k')).toBe(false)
      expect(storage.setModel('m')).toBe(false)
      expect(storage.setLastScenario('mac-slow')).toBe(false)
      expect(storage.saveQuizResult({ courseId: 'c', grades: [], completedAt: '2026-08-08T00:00:00Z' })).toBe(false)
    } finally {
      spy.mockRestore()
    }
  })
})
