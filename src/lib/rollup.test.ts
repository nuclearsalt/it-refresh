import { gradeToPoints, weakAreas } from './rollup'
import { scenarios } from '../data/scenarios'
import type { StoredScenarioResult } from '../data/types'

function result(scenarioId: string, acc: string, clar: string): StoredScenarioResult {
  return {
    scenarioId,
    gradeReport: {
      accuracy: { grade: acc as never, justification: '' },
      clarity: { grade: clar as never, justification: '' },
      priority: null, jargonFlags: [], modelAnswer: '', overallFeedback: '',
    },
    transcript: [], completedAt: '2026-08-08T12:00:00Z',
  }
}

describe('gradeToPoints', () => {
  it('maps the scale', () => {
    expect(gradeToPoints('A')).toBe(4)
    expect(gradeToPoints('B-')).toBe(2.7)
    expect(gradeToPoints('F')).toBe(0)
  })
})

describe('weakAreas', () => {
  it('returns empty for no results', () => {
    expect(weakAreas([], scenarios)).toEqual([])
  })

  it('sorts weakest first and includes axis rollups', () => {
    const out = weakAreas([result('mac-slow', 'A', 'C')], scenarios)
    const labels = out.map(w => w.label)
    expect(labels).toContain('Mac')
    expect(labels).toContain('Accuracy')
    expect(labels).toContain('Clarity')
    const clarity = out.find(w => w.label === 'Clarity')!
    const accuracy = out.find(w => w.label === 'Accuracy')!
    expect(clarity.avgPoints).toBeLessThan(accuracy.avgPoints)
    expect(out.indexOf(clarity)).toBeLessThan(out.indexOf(accuracy))
  })

  it('rounds half-cent boundaries correctly with epsilon', () => {
    // Two results pool to [4, 4, 1.7, 0] in Mac bucket: avg 2.425 should round to 2.43
    const out = weakAreas([
      result('mac-slow', 'A', 'A'),      // accuracy 4, clarity 4
      result('mac-slow', 'C-', 'F'),     // accuracy 1.7, clarity 0
    ], scenarios)
    const macArea = out.find(w => w.label === 'Mac')!
    expect(macArea.avgPoints).toBe(2.43)
  })
})
