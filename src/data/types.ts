import type { ReactElement } from 'react'

export interface ChatMessage { role: 'user' | 'assistant'; content: string }

export type Grade = 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D' | 'F'
export interface AxisGrade { grade: Grade; justification: string }
export interface JargonFlag { quote: string; suggestion: string }
export interface GradeReport {
  accuracy: AxisGrade
  clarity: AxisGrade
  priority: AxisGrade | null
  jargonFlags: JargonFlag[]
  modelAnswer: string
  overallFeedback: string
}

export interface Reporter { name: string; dept: string; techComfort: 'low' | 'medium' | 'high' }
export interface Fact { revealedBy: string; fact: string }
export interface Rubric {
  requiredDiagnosticSteps: string[]
  requiredExplanationElements: string[]
  jargonTraps: string[]
}
export interface GroundTruth {
  rootCause: string
  facts: Fact[]
  redHerrings: string[]
  resolutionPath: string
  escalation: string | null
  rubric: Rubric
}
export type Domain = 'mac' | 'network' | 'workspace'
export interface Scenario {
  id: string
  number: number
  title: string
  domain: Domain
  reporter: Reporter
  openingMessage: string
  urgency: string | null
  twist: string | null
  groundTruth: GroundTruth
}

export interface CourseScreenData { heading: string; body: ReactElement }
export interface QuizPrompt { prompt: string; idealAnswer: string }
export interface Course {
  id: string
  title: string
  tagline: string
  screens: CourseScreenData[]
  quiz: QuizPrompt[]
}
export interface QuizGradeReport { accuracy: AxisGrade; clarity: AxisGrade; feedback: string }

export interface GlossaryEntry {
  term: string
  slug: string
  levelOne: string
  full: string
  links: { label: string; url: string }[]
}

export interface StoredScenarioResult {
  scenarioId: string
  gradeReport: GradeReport
  transcript: ChatMessage[]
  completedAt: string
}
export interface StoredQuizResult {
  courseId: string
  grades: { prompt: string; report: QuizGradeReport }[]
  completedAt: string
}
