import { parseGradeReport, parseQuizGrade } from './grading'

const valid = {
  accuracy: { grade: 'A-', justification: 'good isolation' },
  clarity: { grade: 'B', justification: 'one jargon slip' },
  priority: { grade: 'A', justification: 'workaround first' },
  jargonFlags: [{ quote: 'kill the process', suggestion: 'close the stuck program' }],
  modelAnswer: 'ideal path',
  overallFeedback: 'solid work',
}

describe('parseGradeReport', () => {
  it('parses clean JSON', () => {
    expect(parseGradeReport(JSON.stringify(valid))?.accuracy.grade).toBe('A-')
  })

  it('extracts JSON wrapped in prose', () => {
    const wrapped = `Here is the grade:\n${JSON.stringify(valid)}\nGood luck!`
    expect(parseGradeReport(wrapped)?.clarity.grade).toBe('B')
  })

  it('accepts null priority', () => {
    expect(parseGradeReport(JSON.stringify({ ...valid, priority: null }))?.priority).toBeNull()
  })

  it('rejects invalid grade letters', () => {
    const bad = { ...valid, accuracy: { grade: 'A+', justification: 'x' } }
    expect(parseGradeReport(JSON.stringify(bad))).toBeNull()
  })

  it('rejects missing fields and non-JSON', () => {
    expect(parseGradeReport('total garbage')).toBeNull()
    expect(parseGradeReport(JSON.stringify({ accuracy: valid.accuracy }))).toBeNull()
  })
})

describe('parseQuizGrade', () => {
  it('parses a valid quiz grade', () => {
    const q = { accuracy: { grade: 'B+', justification: 'y' }, clarity: { grade: 'A', justification: 'z' }, feedback: 'nice' }
    expect(parseQuizGrade(JSON.stringify(q))?.accuracy.grade).toBe('B+')
  })

  it('returns null on invalid shape', () => {
    expect(parseQuizGrade('{"accuracy": {}}')).toBeNull()
  })
})
