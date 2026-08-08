import type { StoredScenarioResult, StoredQuizResult } from '../data/types'

const P = 'itr:'
const DEFAULT_MODEL = 'claude-sonnet-5'

function read<T>(key: string): T | null {
  const raw = localStorage.getItem(P + key)
  if (raw === null) return null
  try { return JSON.parse(raw) as T } catch { return null }
}
function write(key: string, value: unknown): void {
  localStorage.setItem(P + key, JSON.stringify(value))
}

export function getApiKey(): string | null { return read<string>('apiKey') }
export function setApiKey(key: string): void { write('apiKey', key) }
export function getModel(): string { return read<string>('model') ?? DEFAULT_MODEL }
export function setModel(m: string): void { write('model', m) }

export function saveScenarioResult(r: StoredScenarioResult): void { write(`result:${r.scenarioId}`, r) }
export function getScenarioResult(id: string): StoredScenarioResult | null { return read(`result:${id}`) }
export function listScenarioResults(): StoredScenarioResult[] {
  const out: StoredScenarioResult[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!
    if (k.startsWith(`${P}result:`)) {
      const r = read<StoredScenarioResult>(k.slice(P.length))
      if (r) out.push(r)
    }
  }
  return out
}

export function saveQuizResult(r: StoredQuizResult): void { write(`quiz:${r.courseId}`, r) }
export function getQuizResult(courseId: string): StoredQuizResult | null { return read(`quiz:${courseId}`) }

export function getNotes(scenarioId: string): string { return read<string>(`notes:${scenarioId}`) ?? '' }
export function setNotes(scenarioId: string, text: string): void { write(`notes:${scenarioId}`, text) }
export function getLastScenario(): string | null { return read<string>('lastScenario') }
export function setLastScenario(id: string): void { write('lastScenario', id) }

function allItrKeys(): string[] {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!
    if (k.startsWith(P)) keys.push(k)
  }
  return keys
}

export function exportAll(): string {
  const data: Record<string, string> = {}
  for (const k of allItrKeys()) data[k] = localStorage.getItem(k)!
  return JSON.stringify({ app: 'it-refresh', version: 1, data }, null, 2)
}

export function importAll(json: string): void {
  let parsed: unknown
  try { parsed = JSON.parse(json) } catch { throw new Error('Not valid JSON') }
  const p = parsed as { app?: string; version?: number; data?: Record<string, string> }
  if (p.app !== 'it-refresh' || typeof p.data !== 'object' || p.data === null) {
    throw new Error('Not an IT Refresh backup')
  }
  clearAll()
  for (const [k, v] of Object.entries(p.data)) {
    if (k.startsWith(P) && typeof v === 'string') localStorage.setItem(k, v)
  }
}

export function clearAll(): void {
  for (const k of allItrKeys()) localStorage.removeItem(k)
}
