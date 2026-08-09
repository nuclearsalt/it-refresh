import type { Grade, StoredScenarioResult, Scenario, Domain } from '../data/types'

const POINTS: Record<Grade, number> = {
  A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, D: 1, F: 0,
}
export function gradeToPoints(g: Grade): number { return POINTS[g] }

export interface WeakArea { label: string; avgPoints: number; count: number }

const DOMAIN_LABEL: Record<Domain, string> = { mac: 'Mac', network: 'Network', workspace: 'Workspace' }

export function weakAreas(results: StoredScenarioResult[], scenarios: Scenario[]): WeakArea[] {
  if (results.length === 0) return []
  const buckets = new Map<string, number[]>()
  const push = (label: string, pts: number) => {
    if (!buckets.has(label)) buckets.set(label, [])
    buckets.get(label)!.push(pts)
  }
  for (const r of results) {
    const g = r.gradeReport
    const axisPts = [gradeToPoints(g.accuracy.grade), gradeToPoints(g.clarity.grade)]
    if (g.priority) axisPts.push(gradeToPoints(g.priority.grade))
    const domain = scenarios.find(s => s.id === r.scenarioId)?.domain
    if (domain) for (const p of axisPts) push(DOMAIN_LABEL[domain], p)
    push('Accuracy', gradeToPoints(g.accuracy.grade))
    push('Clarity', gradeToPoints(g.clarity.grade))
    if (g.priority) push('Priority handling', gradeToPoints(g.priority.grade))
  }
  return [...buckets.entries()]
    .map(([label, pts]) => {
      const avg = pts.reduce((a, b) => a + b, 0) / pts.length
      return {
        label,
        avgPoints: Math.round((avg + 1e-10) * 100) / 100,
        count: pts.length,
      }
    })
    .sort((a, b) => a.avgPoints - b.avgPoints)
}
