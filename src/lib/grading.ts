import type { GradeReport, QuizGradeReport, Grade, AxisGrade, JargonFlag } from '../data/types'

const GRADES: Grade[] = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F']

function extractJson(text: string): unknown | null {
  // Try to find a balanced JSON object starting from each '{' in the text
  let searchStart = 0
  while (true) {
    const start = text.indexOf('{', searchStart)
    if (start === -1) return null

    // Try to find the matching closing brace, tracking depth and string state
    let depth = 0
    let inString = false
    let escaped = false
    let end = -1

    for (let i = start; i < text.length; i++) {
      const char = text[i]

      if (escaped) {
        escaped = false
        continue
      }

      if (char === '\\') {
        escaped = true
        continue
      }

      if (char === '"') {
        inString = !inString
        continue
      }

      if (!inString) {
        if (char === '{') {
          depth++
        } else if (char === '}') {
          depth--
          if (depth === 0) {
            end = i
            break
          }
        }
      }
    }

    // If we found a matching closing brace, try to parse
    if (end !== -1) {
      try {
        return JSON.parse(text.slice(start, end + 1))
      } catch {
        // Parse failed, try next candidate
        searchStart = start + 1
        continue
      }
    }

    // No matching brace found, try next candidate
    searchStart = start + 1
  }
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
