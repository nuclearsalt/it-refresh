import { scenarios, getScenario } from './index'

describe('scenario data integrity', () => {
  it('has unique ids and numbers', () => {
    const ids = scenarios.map(s => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    const nums = scenarios.map(s => s.number)
    expect(new Set(nums).size).toBe(nums.length)
  })

  it('every scenario is complete', () => {
    for (const s of scenarios) {
      expect(s.openingMessage.length, s.id).toBeGreaterThan(20)
      expect(s.groundTruth.facts.length, s.id).toBeGreaterThanOrEqual(3)
      expect(s.groundTruth.rootCause.length, s.id).toBeGreaterThan(10)
      expect(s.groundTruth.resolutionPath.length, s.id).toBeGreaterThan(20)
      expect(s.groundTruth.rubric.requiredDiagnosticSteps.length, s.id).toBeGreaterThanOrEqual(2)
      expect(s.groundTruth.rubric.requiredExplanationElements.length, s.id).toBeGreaterThanOrEqual(2)
      expect(s.groundTruth.rubric.jargonTraps.length, s.id).toBeGreaterThanOrEqual(2)
    }
  })

  it('getScenario finds by id', () => {
    expect(getScenario('mac-slow')?.number).toBe(1)
    expect(getScenario('nope')).toBeUndefined()
  })

  it('has all 12 v1 scenarios, 4 per domain', () => {
    expect(scenarios).toHaveLength(12)
    for (const d of ['mac', 'network', 'workspace'] as const) {
      expect(scenarios.filter(s => s.domain === d)).toHaveLength(4)
    }
  })
})
