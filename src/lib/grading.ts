import type { GradeReport, QuizGradeReport, Grade, AxisGrade, JargonFlag } from '../data/types'

const GRADES: Grade[] = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F']

function extractJson(text: string): unknown | null {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end <= start) return null
  try { return JSON.parse(text.slice(start, end + 1)) } catch { return null }
}

function isAxis(v: unknown): v is AxisGrade {
  const a = v as AxisGrade
  return !!a && typeof a === 'object' && GRADES.includes(a.grade) && typeof a.justification === 'string'
}

function isFlag(v: unknown): v is JargonFlag {
  const f = v as JargonFlag
  return !!f && typeof f.quote === 'string' && typeof f.suggestion === 'string'
}

export function parseGradeReport(text: string): GradeReport | null {
  const o = extractJson(text) as Partial<GradeReport> | null
  if (!o) return null
  if (!isAxis(o.accuracy) || !isAxis(o.clarity)) return null
  if (o.priority !== null && !isAxis(o.priority)) return null
  if (!Array.isArray(o.jargonFlags) || !o.jargonFlags.every(isFlag)) return null
  if (typeof o.modelAnswer !== 'string' || typeof o.overallFeedback !== 'string') return null
  return o as GradeReport
}

export function parseQuizGrade(text: string): QuizGradeReport | null {
  const o = extractJson(text) as Partial<QuizGradeReport> | null
  if (!o) return null
  if (!isAxis(o.accuracy) || !isAxis(o.clarity) || typeof o.feedback !== 'string') return null
  return o as QuizGradeReport
}
