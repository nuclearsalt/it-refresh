import type { StoredScenarioResult, StoredQuizResult } from '../data/types'

const P = 'itr:'
const DEFAULT_MODEL = 'claude-sonnet-5'

function read<T>(key: string): T | null {
  const raw = localStorage.getItem(P + key)
  if (raw === null) return null
  try { return JSON.parse(raw) as T } catch { return null }
}
// Returns false (rather than throwing) when the underlying localStorage write fails —
// e.g. Safari private mode, or a full quota. Callers that hold something worth not losing
// (a paid grading result) should check the return value; callers where a lost write is
// harmless (UI prefs) can ignore it.
function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(P + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function getApiKey(): string | null { return read<string>('apiKey') }
export function setApiKey(key: string): boolean { return write('apiKey', key) }
export function getModel(): string { return read<string>('model') ?? DEFAULT_MODEL }
export function setModel(m: string): boolean { return write('model', m) }

export function saveScenarioResult(r: StoredScenarioResult): boolean { return write(`result:${r.scenarioId}`, r) }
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

export function saveQuizResult(r: StoredQuizResult): boolean { return write(`quiz:${r.courseId}`, r) }
export function getQuizResult(courseId: string): StoredQuizResult | null { return read(`quiz:${courseId}`) }

export function getNotes(scenarioId: string): string { return read<string>(`notes:${scenarioId}`) ?? '' }
export function setNotes(scenarioId: string, text: string): boolean { return write(`notes:${scenarioId}`, text) }
export function getLastScenario(): string | null { return read<string>('lastScenario') }
export function setLastScenario(id: string): boolean { return write('lastScenario', id) }

function allItrKeys(): string[] {
  const keys: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!
    if (k.startsWith(P)) keys.push(k)
  }
  return keys
}

// Never include the API key or model choice in an exported backup — this file is downloaded
// as it-refresh-progress.json and users treat exports as non-secret (Drive, email, gists).
const EXCLUDED_FROM_EXPORT = new Set([`${P}apiKey`, `${P}model`])

export function exportAll(): string {
  const data: Record<string, string> = {}
  for (const k of allItrKeys()) {
    if (EXCLUDED_FROM_EXPORT.has(k)) continue
    data[k] = localStorage.getItem(k)!
  }
  return JSON.stringify({ app: 'it-refresh', version: 1, data }, null, 2)
}

export function importAll(json: string): void {
  let parsed: unknown
  try { parsed = JSON.parse(json) } catch { throw new Error('Not valid JSON') }
  const p = parsed as { app?: string; version?: number; data?: Record<string, string> }
  if (p.app !== 'it-refresh' || typeof p.data !== 'object' || p.data === null) {
    throw new Error('Not an IT Refresh backup')
  }
  // Restoring progress on a machine must never wipe the API key/model the user just set up —
  // preserve them across the clear-and-restore below, regardless of whether the backup itself
  // carries (stale) values for these keys.
  const preservedApiKey = localStorage.getItem(`${P}apiKey`)
  const preservedModel = localStorage.getItem(`${P}model`)
  clearAll()
  for (const [k, v] of Object.entries(p.data)) {
    if (k.startsWith(P) && typeof v === 'string') localStorage.setItem(k, v)
  }
  if (preservedApiKey !== null) localStorage.setItem(`${P}apiKey`, preservedApiKey)
  if (preservedModel !== null) localStorage.setItem(`${P}model`, preservedModel)
}

export function clearAll(): void {
  for (const k of allItrKeys()) localStorage.removeItem(k)
}
