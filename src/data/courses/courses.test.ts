import { courses, getCourse } from './index'

describe('course data integrity', () => {
  it('unique ids; every course has 5-8 screens and 3-4 quiz prompts', () => {
    const ids = courses.map(c => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const c of courses) {
      expect(c.screens.length, c.id).toBeGreaterThanOrEqual(5)
      expect(c.screens.length, c.id).toBeLessThanOrEqual(8)
      expect(c.quiz.length, c.id).toBeGreaterThanOrEqual(3)
      expect(c.quiz.length, c.id).toBeLessThanOrEqual(4)
      for (const q of c.quiz) expect(q.idealAnswer.length, c.id).toBeGreaterThan(20)
    }
  })

  it('getCourse finds slice-the-pie', () => {
    expect(getCourse('slice-the-pie')?.title).toBe('Slice the Pie')
  })

  it('contains all four v1 courses', () => {
    expect(courses.map(c => c.id).sort()).toEqual(['network-paths', 'six-step', 'slice-the-pie', 'triage'])
  })
})
