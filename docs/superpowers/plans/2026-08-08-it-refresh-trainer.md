# IT Refresh Trainer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static React SPA that trains corporate IT support skills via LLM role-played ticket scenarios, theory courses with recall quizzes, and a jargon glossary — deployed to GitHub Pages.

**Architecture:** Vite + React + TypeScript SPA with hash routing. All content (scenarios, courses, glossary) is typed TS data in the repo. One `claudeClient` module makes browser-direct Claude API calls with a user-supplied key (BYOK, localStorage only); everything else is pure logic + components, fully unit-testable with the client mocked.

**Tech Stack:** Vite 6, React 18, TypeScript (strict), react-router-dom 6 (HashRouter), Vitest + React Testing Library + jsdom, GitHub Actions → GitHub Pages.

## Global Constraints

- Node 20+. All commands run from repo root: `/Users/john/Documents/claude-projects/it-refresh`
- Default model string: `claude-sonnet-5`. Anthropic version header: `2023-06-01`. Browser CORS header: `anthropic-dangerous-direct-browser-access: true`
- Every localStorage key is prefixed `itr:`
- The API key NEVER appears in the repo, in code, or in tests — only typed into Settings at runtime
- All LLM calls go through `src/lib/claudeClient.ts`; every test mocks it (or mocks `fetch` when testing the client itself)
- macOS content targets macOS 15 Sequoia
- TDD for all logic/UI tasks: write failing test → verify fail → implement → verify pass → commit. Content-only and config-only steps are noted explicitly as non-TDD
- Commit after every green cycle. Never commit with failing tests

## File Structure

```
index.html                      Vite entry
vite.config.ts                  base '/it-refresh/', vitest config
tsconfig.json                   strict TS
src/main.tsx                    React root
src/App.tsx                     HashRouter + routes
src/styles.css                  helpdesk-console theme (dark, chips, cards)
src/test/setup.ts               jest-dom setup
src/data/types.ts               ALL shared interfaces (single source of truth)
src/data/scenarios/*.ts         one file per scenario + index.ts
src/data/courses/*.tsx          one file per course + index.ts
src/data/glossary.ts            glossary entries
src/lib/storage.ts              localStorage wrappers + export/import
src/lib/claudeClient.ts         the ONLY fetch-to-Claude module
src/lib/prompts.ts              end-user + grading prompt builders
src/lib/grading.ts              parse LLM grading JSON
src/lib/rollup.ts               grade→points, weak-area math
src/components/Layout.tsx       sidebar shell
src/components/KeyGate.tsx      "add your API key" gate
src/components/Jargon.tsx       hover-definition inline term
src/components/ChatThread.tsx   message list renderer
src/components/GradeReportView.tsx
src/pages/Dashboard.tsx, ScenarioList.tsx, ScenarioChat.tsx,
          Courses.tsx, CoursePlayer.tsx, Glossary.tsx,
          GlossaryEntryPage.tsx, Scorecard.tsx, Settings.tsx
.github/workflows/deploy.yml    build+test+deploy Pages
```

Dependency order note: glossary/Jargon (Task 11) is built **before** courses (Tasks 12–13) because course content embeds `<Jargon>` terms. The spec's build-order listed courses first; this plan swaps them for the dependency — same week, no scope change.

---

### Task 1: Project scaffold, theme, layout shell, routing

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/test/setup.ts`, `src/components/Layout.tsx`, stub pages `src/pages/{Dashboard,ScenarioList,ScenarioChat,Courses,CoursePlayer,Glossary,GlossaryEntryPage,Scorecard,Settings}.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: route map `#/`, `#/scenarios`, `#/scenario/:id`, `#/courses`, `#/course/:id`, `#/glossary`, `#/glossary/:slug`, `#/scorecard`, `#/settings`; CSS classes `.sidebar`, `.card`, `.chip`, `.chip-urgent`, `.chip-ok`, `.chip-warn`, `.btn`, `.btn-primary`; each stub page renders `<h2>` with its name

- [ ] **Step 1: Create package.json and install dependencies** *(config, non-TDD)*

```json
{
  "name": "it-refresh",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

Run:
```bash
npm install react react-dom react-router-dom
npm install -D typescript vite @vitejs/plugin-react @types/react @types/react-dom vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

- [ ] **Step 2: Create config files** *(config, non-TDD)*

`vite.config.ts`:
```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/it-refresh/',
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
})
```

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"]
}
```

`index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>IT Refresh</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/test/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 3: Write the failing test**

`src/App.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App shell', () => {
  it('renders sidebar navigation links', () => {
    render(<App />)
    for (const label of ['Dashboard', 'Scenarios', 'Courses', 'Glossary', 'Scorecard', 'Settings']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    }
  })

  it('renders the Dashboard page at the root route', () => {
    window.location.hash = '#/'
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })
})
```

- [ ] **Step 4: Run test to verify it fails**

Run: `npm test`
Expected: FAIL — cannot resolve `./App`

- [ ] **Step 5: Implement shell**

`src/main.tsx`:
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>,
)
```

Each stub page follows this pattern (repeat for all nine, with its own name):
```tsx
export default function Dashboard() {
  return <h2>Dashboard</h2>
}
```

`src/components/Layout.tsx`:
```tsx
import { NavLink, Outlet } from 'react-router-dom'

const links = [
  ['/', 'Dashboard'], ['/scenarios', 'Scenarios'], ['/courses', 'Courses'],
  ['/glossary', 'Glossary'], ['/scorecard', 'Scorecard'], ['/settings', 'Settings'],
] as const

export default function Layout() {
  return (
    <div className="app">
      <nav className="sidebar">
        <div className="logo">🛠 IT Refresh</div>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
        ))}
      </nav>
      <main className="content"><Outlet /></main>
    </div>
  )
}
```

`src/App.tsx`:
```tsx
import { HashRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import ScenarioList from './pages/ScenarioList'
import ScenarioChat from './pages/ScenarioChat'
import Courses from './pages/Courses'
import CoursePlayer from './pages/CoursePlayer'
import Glossary from './pages/Glossary'
import GlossaryEntryPage from './pages/GlossaryEntryPage'
import Scorecard from './pages/Scorecard'
import Settings from './pages/Settings'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/scenarios" element={<ScenarioList />} />
          <Route path="/scenario/:id" element={<ScenarioChat />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/course/:id" element={<CoursePlayer />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/glossary/:slug" element={<GlossaryEntryPage />} />
          <Route path="/scorecard" element={<Scorecard />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
```

`src/styles.css` (helpdesk-console theme — complete file):
```css
:root {
  --bg: #12151a; --panel: #1a1f27; --panel2: #222935; --border: #2e3745;
  --text: #d7dde6; --dim: #8b96a5; --accent: #4da3ff; --urgent: #ff6b5e;
  --ok: #58c48a; --warn: #e8b34b; --mono: "SF Mono", ui-monospace, Menlo, monospace;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text);
  font: 15px/1.5 -apple-system, "Segoe UI", sans-serif; }
.app { display: flex; min-height: 100vh; }
.sidebar { width: 190px; flex-shrink: 0; background: var(--panel);
  border-right: 1px solid var(--border); padding: 16px 10px; }
.sidebar .logo { font-weight: 700; margin-bottom: 18px; padding: 0 8px; }
.sidebar a { display: block; color: var(--dim); text-decoration: none;
  padding: 7px 8px; border-radius: 6px; margin-bottom: 2px; }
.sidebar a.active { background: var(--panel2); color: var(--text); }
.content { flex: 1; padding: 24px 28px; max-width: 980px; }
.card { background: var(--panel); border: 1px solid var(--border);
  border-radius: 8px; padding: 14px 16px; margin-bottom: 10px; }
.chip { display: inline-block; font-family: var(--mono); font-size: 12px;
  padding: 1px 8px; border-radius: 10px; border: 1px solid var(--border);
  color: var(--dim); margin-left: 6px; }
.chip-urgent { color: var(--urgent); border-color: var(--urgent); }
.chip-ok { color: var(--ok); border-color: var(--ok); }
.chip-warn { color: var(--warn); border-color: var(--warn); }
.btn { background: var(--panel2); color: var(--text); border: 1px solid var(--border);
  border-radius: 6px; padding: 7px 14px; cursor: pointer; font-size: 14px; }
.btn-primary { background: var(--accent); border-color: var(--accent); color: #0b0e12; }
.btn:disabled { opacity: 0.5; cursor: default; }
input, textarea, select { background: var(--panel2); color: var(--text);
  border: 1px solid var(--border); border-radius: 6px; padding: 8px 10px;
  font: inherit; width: 100%; }
h2 { margin-top: 0; }
.dim { color: var(--dim); }
.mono { font-family: var(--mono); }
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test`
Expected: 2 PASS

- [ ] **Step 7: Verify dev server boots** *(manual smoke)*

Run: `npm run dev` — open the printed URL, confirm sidebar + Dashboard heading render. Ctrl-C.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: scaffold Vite+React app with routing, layout shell, theme"
```

---

### Task 2: Shared types + storage module (localStorage, export/import)

**Files:**
- Create: `src/data/types.ts`, `src/lib/storage.ts`
- Test: `src/lib/storage.test.ts`

**Interfaces:**
- Produces (types.ts — the single source of truth every later task imports):

```ts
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
```

- Produces (storage.ts):

```ts
getApiKey(): string | null            setApiKey(key: string): void
getModel(): string /* 'claude-sonnet-5' default */   setModel(m: string): void
saveScenarioResult(r: StoredScenarioResult): void
getScenarioResult(id: string): StoredScenarioResult | null
listScenarioResults(): StoredScenarioResult[]
saveQuizResult(r: StoredQuizResult): void
getQuizResult(courseId: string): StoredQuizResult | null
getNotes(scenarioId: string): string  setNotes(scenarioId: string, text: string): void
getLastScenario(): string | null      setLastScenario(id: string): void
exportAll(): string                   importAll(json: string): void /* throws on invalid */
clearAll(): void
```

- [ ] **Step 1: Create `src/data/types.ts`** with the exact content from the Interfaces block above. *(pure types, non-TDD)*

- [ ] **Step 2: Write the failing tests**

`src/lib/storage.test.ts`:
```ts
import * as storage from './storage'
import type { StoredScenarioResult } from '../data/types'

const result: StoredScenarioResult = {
  scenarioId: 'mac-slow',
  gradeReport: {
    accuracy: { grade: 'A-', justification: 'good' },
    clarity: { grade: 'B', justification: 'some jargon' },
    priority: { grade: 'A', justification: 'workaround first' },
    jargonFlags: [{ quote: 'kill the process', suggestion: 'close the frozen program' }],
    modelAnswer: 'ideal path',
    overallFeedback: 'solid',
  },
  transcript: [{ role: 'assistant', content: 'hi' }],
  completedAt: '2026-08-08T12:00:00Z',
}

beforeEach(() => localStorage.clear())

describe('storage', () => {
  it('api key round-trips and defaults to null', () => {
    expect(storage.getApiKey()).toBeNull()
    storage.setApiKey('sk-test')
    expect(storage.getApiKey()).toBe('sk-test')
  })

  it('model defaults to claude-sonnet-5', () => {
    expect(storage.getModel()).toBe('claude-sonnet-5')
    storage.setModel('claude-opus-5')
    expect(storage.getModel()).toBe('claude-opus-5')
  })

  it('scenario results round-trip and list', () => {
    expect(storage.getScenarioResult('mac-slow')).toBeNull()
    storage.saveScenarioResult(result)
    expect(storage.getScenarioResult('mac-slow')?.gradeReport.accuracy.grade).toBe('A-')
    expect(storage.listScenarioResults()).toHaveLength(1)
  })

  it('notes and last-scenario round-trip', () => {
    expect(storage.getNotes('mac-slow')).toBe('')
    storage.setNotes('mac-slow', 'fan loud')
    expect(storage.getNotes('mac-slow')).toBe('fan loud')
    storage.setLastScenario('mac-slow')
    expect(storage.getLastScenario()).toBe('mac-slow')
  })

  it('exportAll/importAll round-trips everything', () => {
    storage.setApiKey('sk-test')
    storage.saveScenarioResult(result)
    const blob = storage.exportAll()
    localStorage.clear()
    storage.importAll(blob)
    expect(storage.getApiKey()).toBe('sk-test')
    expect(storage.getScenarioResult('mac-slow')).not.toBeNull()
  })

  it('importAll rejects invalid payloads', () => {
    expect(() => storage.importAll('not json')).toThrow()
    expect(() => storage.importAll('{"evil":"x"}')).toThrow()
  })

  it('clearAll removes only itr: keys', () => {
    storage.setApiKey('sk-test')
    localStorage.setItem('other-app', 'keep')
    storage.clearAll()
    expect(storage.getApiKey()).toBeNull()
    expect(localStorage.getItem('other-app')).toBe('keep')
  })
})
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test -- storage`
Expected: FAIL — cannot resolve `./storage`

- [ ] **Step 4: Implement `src/lib/storage.ts`**

```ts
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
  for (const [k, v] of Object.entries(p.data)) {
    if (k.startsWith(P) && typeof v === 'string') localStorage.setItem(k, v)
  }
}

export function clearAll(): void {
  for (const k of allItrKeys()) localStorage.removeItem(k)
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- storage`
Expected: 7 PASS

- [ ] **Step 6: Commit**

```bash
git add src/data/types.ts src/lib/storage.ts src/lib/storage.test.ts
git commit -m "feat: shared types and localStorage storage module with export/import"
```

---

### Task 3: claudeClient — the single Claude API wrapper

**Files:**
- Create: `src/lib/claudeClient.ts`
- Test: `src/lib/claudeClient.test.ts`

**Interfaces:**
- Consumes: `ChatMessage` from `src/data/types.ts`
- Produces:

```ts
export class ClaudeApiError extends Error { status: number }
export interface ChatOptions {
  apiKey: string; model: string; system: string
  messages: ChatMessage[]; maxTokens?: number  // default 1024
}
export async function chat(opts: ChatOptions): Promise<string>
```

- [ ] **Step 1: Write the failing tests**

`src/lib/claudeClient.test.ts`:
```ts
import { chat, ClaudeApiError } from './claudeClient'

const okResponse = {
  ok: true,
  json: async () => ({ content: [{ type: 'text', text: 'hello ' }, { type: 'text', text: 'there' }] }),
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse))
})

describe('claudeClient.chat', () => {
  it('POSTs to the messages API with required headers and body', async () => {
    await chat({
      apiKey: 'sk-test', model: 'claude-sonnet-5', system: 'be helpful',
      messages: [{ role: 'user', content: 'hi' }],
    })
    const [url, init] = vi.mocked(fetch).mock.calls[0]
    expect(url).toBe('https://api.anthropic.com/v1/messages')
    expect(init?.method).toBe('POST')
    const headers = init?.headers as Record<string, string>
    expect(headers['x-api-key']).toBe('sk-test')
    expect(headers['anthropic-version']).toBe('2023-06-01')
    expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true')
    const body = JSON.parse(init?.body as string)
    expect(body).toEqual({
      model: 'claude-sonnet-5', max_tokens: 1024, system: 'be helpful',
      messages: [{ role: 'user', content: 'hi' }],
    })
  })

  it('concatenates text blocks from the response', async () => {
    const text = await chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
    })
    expect(text).toBe('hello there')
  })

  it('throws ClaudeApiError with status on non-OK response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 429, text: async () => 'rate limited',
    }))
    await expect(chat({
      apiKey: 'k', model: 'm', system: 's', messages: [{ role: 'user', content: 'hi' }],
    })).rejects.toThrowError(ClaudeApiError)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- claudeClient`
Expected: FAIL — cannot resolve `./claudeClient`

- [ ] **Step 3: Implement `src/lib/claudeClient.ts`**

```ts
import type { ChatMessage } from '../data/types'

export class ClaudeApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ClaudeApiError'
  }
}

export interface ChatOptions {
  apiKey: string
  model: string
  system: string
  messages: ChatMessage[]
  maxTokens?: number
}

export async function chat(opts: ChatOptions): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': opts.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: opts.model,
      max_tokens: opts.maxTokens ?? 1024,
      system: opts.system,
      messages: opts.messages,
    }),
  })
  if (!res.ok) throw new ClaudeApiError(res.status, await res.text())
  const data = await res.json() as { content: { type: string; text?: string }[] }
  return data.content.filter(b => b.type === 'text').map(b => b.text ?? '').join('')
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- claudeClient`
Expected: 3 PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/claudeClient.ts src/lib/claudeClient.test.ts
git commit -m "feat: browser-direct Claude API client"
```

---

### Task 4: Settings page + KeyGate component

**Files:**
- Modify: `src/pages/Settings.tsx` (replace stub)
- Create: `src/components/KeyGate.tsx`
- Test: `src/pages/Settings.test.tsx`, `src/components/KeyGate.test.tsx`

**Interfaces:**
- Consumes: `storage.getApiKey/setApiKey/getModel/setModel/clearAll`
- Produces: `<KeyGate>{children}</KeyGate>` — renders children when a key exists, else a card with text "Add your API key in Settings to use this" and a link to `/settings`. Settings has: password-type input labeled "Anthropic API key", select labeled "Model" (options `claude-sonnet-5`, `claude-opus-5`, `claude-haiku-4-5-20251001`), button "Save", two-click "Clear all data" (first click turns it into "Really clear everything?"; no window.confirm)

- [ ] **Step 1: Write the failing tests**

`src/pages/Settings.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Settings from './Settings'
import * as storage from '../lib/storage'

beforeEach(() => localStorage.clear())

const setup = () => render(<MemoryRouter><Settings /></MemoryRouter>)

describe('Settings', () => {
  it('saves the API key and model', async () => {
    const user = userEvent.setup()
    setup()
    await user.type(screen.getByLabelText('Anthropic API key'), 'sk-ant-xyz')
    await user.selectOptions(screen.getByLabelText('Model'), 'claude-opus-5')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(storage.getApiKey()).toBe('sk-ant-xyz')
    expect(storage.getModel()).toBe('claude-opus-5')
  })

  it('clear-all requires a second confirming click', async () => {
    const user = userEvent.setup()
    storage.setApiKey('sk-ant-xyz')
    setup()
    await user.click(screen.getByRole('button', { name: 'Clear all data' }))
    expect(storage.getApiKey()).toBe('sk-ant-xyz')
    await user.click(screen.getByRole('button', { name: 'Really clear everything?' }))
    expect(storage.getApiKey()).toBeNull()
  })
})
```

`src/components/KeyGate.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import KeyGate from './KeyGate'
import * as storage from '../lib/storage'

beforeEach(() => localStorage.clear())

describe('KeyGate', () => {
  it('shows gate card with settings link when no key', () => {
    render(<MemoryRouter><KeyGate><p>secret</p></KeyGate></MemoryRouter>)
    expect(screen.queryByText('secret')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument()
  })

  it('renders children when key exists', () => {
    storage.setApiKey('sk-ant-xyz')
    render(<MemoryRouter><KeyGate><p>secret</p></KeyGate></MemoryRouter>)
    expect(screen.getByText('secret')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- Settings KeyGate`
Expected: FAIL — Settings stub has no form; KeyGate unresolved

- [ ] **Step 3: Implement**

`src/components/KeyGate.tsx`:
```tsx
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getApiKey } from '../lib/storage'

export default function KeyGate({ children }: { children: ReactNode }) {
  if (getApiKey()) return <>{children}</>
  return (
    <div className="card">
      <p>Add your API key in Settings to use this.</p>
      <p className="dim">Theory courses and the glossary work without one.</p>
      <Link className="btn btn-primary" to="/settings">Open Settings</Link>
    </div>
  )
}
```

`src/pages/Settings.tsx`:
```tsx
import { useState } from 'react'
import * as storage from '../lib/storage'

const MODELS = ['claude-sonnet-5', 'claude-opus-5', 'claude-haiku-4-5-20251001']

export default function Settings() {
  const [key, setKey] = useState(storage.getApiKey() ?? '')
  const [model, setModel] = useState(storage.getModel())
  const [saved, setSaved] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <div>
      <h2>Settings</h2>
      <div className="card">
        <label htmlFor="apiKey">Anthropic API key</label>
        <input id="apiKey" type="password" value={key}
          onChange={e => { setKey(e.target.value); setSaved(false) }} />
        <p className="dim">Stored only in this browser. It never leaves this machine except to call the Claude API directly.</p>
        <label htmlFor="model">Model</label>
        <select id="model" value={model} onChange={e => setModel(e.target.value)}>
          {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <p>
          <button className="btn btn-primary" onClick={() => {
            storage.setApiKey(key.trim())
            storage.setModel(model)
            setSaved(true)
          }}>Save</button>
          {saved && <span className="chip chip-ok">Saved</span>}
        </p>
      </div>
      <div className="card">
        <button className="btn" onClick={() => {
          if (!confirmClear) { setConfirmClear(true); return }
          storage.clearAll()
          setKey(''); setModel(storage.getModel()); setConfirmClear(false)
        }}>
          {confirmClear ? 'Really clear everything?' : 'Clear all data'}
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: all PASS (including earlier suites)

- [ ] **Step 5: Commit**

```bash
git add src/pages/Settings.tsx src/pages/Settings.test.tsx src/components/KeyGate.tsx src/components/KeyGate.test.tsx
git commit -m "feat: settings page with BYOK entry and KeyGate"
```

---

### Task 5: Scenario data — 4 Mac scenarios + index + validation test

**Files:**
- Create: `src/data/scenarios/mac-slow.ts`, `src/data/scenarios/mac-disk-full.ts`, `src/data/scenarios/mac-app-error.ts`, `src/data/scenarios/mac-shutdowns.ts`, `src/data/scenarios/index.ts`
- Test: `src/data/scenarios/scenarios.test.ts`

**Interfaces:**
- Consumes: `Scenario` from `src/data/types.ts`
- Produces: `export const scenarios: Scenario[]` and `export function getScenario(id: string): Scenario | undefined` from `src/data/scenarios/index.ts`

- [ ] **Step 1: Write the failing validation test** (this test guards ALL current and future scenario files)

`src/data/scenarios/scenarios.test.ts`:
```ts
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
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- scenarios`
Expected: FAIL — cannot resolve `./index`

- [ ] **Step 3: Create the 4 Mac scenario files** *(content step — exact data below)*

`src/data/scenarios/mac-slow.ts`:
```ts
import type { Scenario } from '../types'

export const macSlow: Scenario = {
  id: 'mac-slow',
  number: 1,
  title: '"My Mac is SO slow today"',
  domain: 'mac',
  reporter: { name: 'Maya', dept: 'Sales', techComfort: 'low' },
  openingMessage: "My Mac has been crawling ALL morning and I present to a client at 2pm — that's in 40 minutes. Can you fix it right now??",
  urgency: 'Presents to a client in 40 minutes',
  twist: null,
  groundTruth: {
    rootCause: 'Chrome has ~40 tabs open including a live sales dashboard tab that has a memory leak; one Chrome Helper process is pinning the CPU, which also spins the fan.',
    facts: [
      { revealedBy: 'Asking whether everything is slow or mostly one app', fact: "Mostly Chrome, and the fan is really loud. Keynote opened fine earlier." },
      { revealedBy: 'Asking how many tabs / what she keeps open', fact: 'She keeps "everything" open — around 40 tabs, including the sales dashboard she leaves running for days.' },
      { revealedBy: 'Asking when she last restarted the Mac or Chrome', fact: '"I never restart, I just close the lid."' },
      { revealedBy: 'Asking if she has seen any low-disk warnings', fact: 'No warnings; storage is fine.' },
    ],
    redHerrings: ['"IT pushed some update last week, maybe that broke it?" (the update is unrelated)'],
    resolutionPath: 'Acknowledge the deadline and secure the presentation first: her slides are in Keynote, which works — have her open the deck now so she is safe for 2pm. Then quit Chrome fully (saving tabs) and reopen only the tabs she needs; the runaway dashboard tab was the load. Advise restarting the Mac tonight and not keeping 40 tabs pinned.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Acknowledged the 40-minute deadline and secured a workaround (presentation safety) before deep troubleshooting',
        'Localized the problem: whole machine vs one app (slice the pie)',
        'Identified Chrome/tab load as the cause, not the OS or hardware',
        'Verified with her that things were fast again after the fix',
      ],
      requiredExplanationElements: [
        'Cause-and-effect in plain words, e.g. "one webpage is hogging your computer\'s attention, so everything else has to wait"',
        'A concrete prevention tip (restart sometimes / fewer standing tabs) without lecturing',
      ],
      jargonTraps: ['process', 'CPU', 'RAM', 'Activity Monitor', 'kill', 'memory leak'],
    },
  },
}
```

`src/data/scenarios/mac-disk-full.ts`:
```ts
import type { Scenario } from '../types'

export const macDiskFull: Scenario = {
  id: 'mac-disk-full',
  number: 2,
  title: '"It says my startup disk is almost full"',
  domain: 'mac',
  reporter: { name: 'Marcus', dept: 'Design', techComfort: 'medium' },
  openingMessage: "I keep getting a popup that my startup disk is almost full and now Figma exports are failing. What do I delete? I'm scared to delete the wrong thing.",
  urgency: null,
  twist: null,
  groundTruth: {
    rootCause: 'Local video renders in ~/Movies (about 90 GB) plus a Trash that has never been emptied (about 60 GB). The disk is at 98%.',
    facts: [
      { revealedBy: 'Asking what kind of files he works with', fact: 'Big product-video renders; he exports locally "to be safe" and uploads to Drive later — but never deletes the local copies.' },
      { revealedBy: 'Asking whether he ever empties the Trash', fact: '"Wait, deleting doesn\'t actually delete it?" — Trash has a year of files in it.' },
      { revealedBy: 'Asking him to open System Settings > General > Storage (Sequoia)', fact: 'Storage shows Movies as the biggest category, then Trash.' },
    ],
    redHerrings: ['He suspects "the system is bloated" and wants to reinstall macOS'],
    resolutionPath: 'Walk him through Sequoia\'s Storage pane to see what is actually big. Confirm the renders are already safely in Drive, then delete local copies and empty the Trash. Set Trash to auto-empty after 30 days. Explain that files in Trash still take up space until emptied.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Measured before deleting: used the Storage pane to find what is actually large',
        'Verified cloud copies exist before deleting local files',
        'Emptied Trash and set up auto-empty as prevention',
      ],
      requiredExplanationElements: [
        'Explained that trashed files still occupy disk space until the Trash is emptied',
        'Reassured him about what is safe to delete and why, before deleting anything',
      ],
      jargonTraps: ['purgeable', 'APFS', 'cache', 'storage optimization'],
    },
  },
}
```

`src/data/scenarios/mac-app-error.ts`:
```ts
import type { Scenario } from '../types'

export const macAppError: Scenario = {
  id: 'mac-app-error',
  number: 3,
  title: '"Excel crashes every single time I open it"',
  domain: 'mac',
  reporter: { name: 'Dana', dept: 'Accounting', techComfort: 'medium' },
  openingMessage: 'Excel shows "Microsoft Excel quit unexpectedly" every time I open it. Word and Outlook are fine. I already rebooted twice, it did nothing.',
  urgency: null,
  twist: null,
  groundTruth: {
    rootCause: 'Excel is three versions out of date and crashes on launch trying to load a corrupted recent-workbook state; updating Excel fixes it.',
    facts: [
      { revealedBy: 'Asking if other apps (or other Office apps) have problems', fact: 'Only Excel. Word and Outlook are fine — so it is app-level, not OS or hardware.' },
      { revealedBy: 'Asking what changed / when it started', fact: 'Started Monday. She always clicks "Later" on the Microsoft AutoUpdate popup because she is busy.' },
      { revealedBy: 'Asking her to check the version or open Microsoft AutoUpdate', fact: 'AutoUpdate shows Excel pending updates from three versions back.' },
      { revealedBy: 'Asking whether it crashes before or after a file opens', fact: 'Crashes immediately at launch, before any spreadsheet appears.' },
    ],
    redHerrings: ['She is convinced a specific "cursed" budget file broke Excel forever'],
    resolutionPath: 'Slice: only one app fails, so it is application-level. Run Microsoft AutoUpdate, install pending Excel updates, relaunch. Verify her budget file opens. Explain why deferring updates eventually bites.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Established scope: one app vs all apps (application-level fault)',
        'Asked what changed / when it started',
        'Applied updates and verified the original file opens afterward',
      ],
      requiredExplanationElements: [
        'Plain-words cause and effect: the app was old and confused, updating gives it a fresh, fixed copy',
        'Non-condescending nudge to let updates run',
      ],
      jargonTraps: ['plist', 'preferences file', 'safe mode', 'clean install'],
    },
  },
}
```

`src/data/scenarios/mac-shutdowns.ts`:
```ts
import type { Scenario } from '../types'

export const macShutdowns: Scenario = {
  id: 'mac-shutdowns',
  number: 4,
  title: '"My laptop keeps shutting off out of nowhere"',
  domain: 'mac',
  reporter: { name: 'Jordan', dept: 'Finance', techComfort: 'low' },
  openingMessage: "My MacBook just turns OFF randomly — no warning. It's month-end close and I cannot lose my spreadsheets again. Third time today!",
  urgency: 'Month-end close deadlines this week',
  twist: 'Basic troubleshooting will not fix it — this is failing hardware; the right move is a workaround plus escalation.',
  groundTruth: {
    rootCause: 'The battery is failing. The Mac dies only on battery power (even showing 50%+ charge) and never while plugged in. Battery health shows "Service Recommended". Hardware repair required.',
    facts: [
      { revealedBy: 'Asking whether it happens plugged in or on battery', fact: 'Now that they think about it — only when unplugged. It has never died at their desk dock.' },
      { revealedBy: 'Asking what the battery percentage showed when it died', fact: 'It said around 50% and still just went black.' },
      { revealedBy: 'Asking them to check System Settings > Battery (Sequoia)', fact: 'Battery Health says "Service Recommended".' },
      { revealedBy: 'Asking if software was updated or anything installed recently', fact: 'Nothing new — and a restart / OS update earlier this week changed nothing.' },
    ],
    redHerrings: ['They installed a "Mac cleaner" app last month and suspect it', '"Maybe it is a virus?"'],
    resolutionPath: 'Pattern isolates it to power hardware: dies on battery, never plugged in, health says Service Recommended. Software fixes will not help. Immediate workaround for month-end: keep it plugged in at the desk (it is stable on power) or issue a loaner. Then open a repair (AppleCare/authorized service) for battery replacement, with data backed up first.',
    escalation: 'Hardware repair ticket — battery replacement. Basic software troubleshooting cannot fix failing hardware; recognizing that quickly IS the win.',
    rubric: {
      requiredDiagnosticSteps: [
        'Found the discriminating pattern: on-battery vs plugged-in',
        'Confirmed with Battery Health status rather than guessing',
        'Offered an immediate workaround (stay plugged in / loaner) protecting the month-end deadline',
        'Escalated to hardware repair instead of looping on software fixes',
      ],
      requiredExplanationElements: [
        'Plain-words diagnosis: the battery can no longer hold/deliver charge reliably, so the Mac loses power without warning',
        'Set expectations: what happens next, how long, and how they keep working meanwhile',
      ],
      jargonTraps: ['SMC', 'kernel panic', 'Apple Diagnostics', 'cycle count'],
    },
  },
}
```

- [ ] **Step 4: Create `src/data/scenarios/index.ts`**

```ts
import type { Scenario } from '../types'
import { macSlow } from './mac-slow'
import { macDiskFull } from './mac-disk-full'
import { macAppError } from './mac-app-error'
import { macShutdowns } from './mac-shutdowns'

export const scenarios: Scenario[] = [macSlow, macDiskFull, macAppError, macShutdowns]

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find(s => s.id === id)
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- scenarios`
Expected: 3 PASS

- [ ] **Step 6: Commit**

```bash
git add src/data/scenarios/
git commit -m "feat: scenario schema validation and 4 Mac scenarios"
```

---

### Task 6: Prompt builders (end-user role-play + grading + quiz grading)

**Files:**
- Create: `src/lib/prompts.ts`
- Test: `src/lib/prompts.test.ts`

**Interfaces:**
- Consumes: `Scenario`, `ChatMessage`, `QuizPrompt` from types; scenario data shape from Task 5
- Produces:

```ts
export function buildEndUserSystem(scenario: Scenario): string
export function buildGradingRequest(scenario: Scenario, transcript: ChatMessage[], finalAnswer: string): { system: string; user: string }
export function buildQuizGradingRequest(q: QuizPrompt, answer: string): { system: string; user: string }
```

- [ ] **Step 1: Write the failing tests**

`src/lib/prompts.test.ts`:
```ts
import { buildEndUserSystem, buildGradingRequest, buildQuizGradingRequest } from './prompts'
import { getScenario } from '../data/scenarios'

const scenario = getScenario('mac-slow')!

describe('buildEndUserSystem', () => {
  const sys = buildEndUserSystem(scenario)

  it('embeds persona, root cause, and every fact', () => {
    expect(sys).toContain('Maya')
    expect(sys).toContain(scenario.groundTruth.rootCause)
    for (const f of scenario.groundTruth.facts) expect(sys).toContain(f.fact)
  })

  it('includes the behavior rules', () => {
    expect(sys).toMatch(/never volunteer the diagnosis/i)
    expect(sys).toMatch(/jargon/i)
    expect(sys).toMatch(/what does that mean/i)
    expect(sys).toContain(scenario.urgency!)
  })
})

describe('buildGradingRequest', () => {
  const transcript = [{ role: 'assistant' as const, content: 'It is slow!' }]
  const { system, user } = buildGradingRequest(scenario, transcript, 'Close Chrome, one page is hogging things')

  it('demands JSON with the GradeReport schema keys', () => {
    for (const key of ['accuracy', 'clarity', 'priority', 'jargonFlags', 'modelAnswer', 'overallFeedback']) {
      expect(system).toContain(key)
    }
  })

  it('includes rubric, transcript, and final answer', () => {
    expect(system).toContain(scenario.groundTruth.rubric.requiredDiagnosticSteps[0])
    expect(user).toContain('It is slow!')
    expect(user).toContain('Close Chrome, one page is hogging things')
  })
})

describe('buildQuizGradingRequest', () => {
  it('includes prompt, ideal answer, and student answer', () => {
    const { system, user } = buildQuizGradingRequest(
      { prompt: 'First split?', idealAnswer: 'Device vs not-device' }, 'I would check if others see it too')
    expect(system).toContain('accuracy')
    expect(user).toContain('First split?')
    expect(user).toContain('Device vs not-device')
    expect(user).toContain('I would check if others see it too')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- prompts`
Expected: FAIL — cannot resolve `./prompts`

- [ ] **Step 3: Implement `src/lib/prompts.ts`**

```ts
import type { Scenario, ChatMessage, QuizPrompt } from '../data/types'

export function buildEndUserSystem(s: Scenario): string {
  const g = s.groundTruth
  return `You are role-playing ${s.reporter.name}, a ${s.reporter.techComfort}-tech-comfort employee in ${s.reporter.dept}, talking to your company's IT support person in a chat. Stay in character the entire time.

THE ACTUAL PROBLEM (you don't understand this yourself — never state it directly):
${g.rootCause}

FACTS YOU KNOW (reveal each ONLY if the IT person's question would realistically surface it):
${g.facts.map(f => `- If they ask about: ${f.revealedBy} → you reveal: ${f.fact}`).join('\n')}

RED HERRINGS you genuinely believe (offer them unprompted once or twice):
${g.redHerrings.map(r => `- ${r}`).join('\n')}

RULES:
- You are not technical. Describe symptoms the way a normal person would ("the spinny wheel thing").
- NEVER volunteer the diagnosis or use technical vocabulary you wouldn't know.
- If the IT person uses jargon or gives a convoluted explanation, respond with confusion, e.g. "sorry — what does that mean?" and make them rephrase. Jargon includes words like: ${g.rubric.jargonTraps.join(', ')}.
${s.urgency ? `- You are under pressure: ${s.urgency}. Push back realistically if they ignore that or move slowly. If they offer a sensible workaround that protects your deadline, be relieved and cooperative.` : '- You are mildly inconvenienced but cooperative.'}
- If they suggest a fix, react as the real outcome would be given THE ACTUAL PROBLEM above: it works only if it addresses the real cause.
- Keep replies short (1-3 sentences), like real chat.`
}

const GRADE_SCALE = 'Grades are letter grades: A, A-, B+, B, B-, C+, C, C-, D, F.'

export function buildGradingRequest(s: Scenario, transcript: ChatMessage[], finalAnswer: string): { system: string; user: string } {
  const g = s.groundTruth
  const system = `You are grading an IT support trainee's performance on a practice ticket. ${GRADE_SCALE}

GROUND TRUTH root cause: ${g.rootCause}
CORRECT RESOLUTION: ${g.resolutionPath}
${g.escalation ? `ESCALATION EXPECTATION: ${g.escalation}` : ''}
RUBRIC — required diagnostic steps:
${g.rubric.requiredDiagnosticSteps.map(x => `- ${x}`).join('\n')}
RUBRIC — required explanation elements:
${g.rubric.requiredExplanationElements.map(x => `- ${x}`).join('\n')}
JARGON TRAPS (their final explanation to the user should avoid these and similar): ${g.rubric.jargonTraps.join(', ')}

Grade three axes:
- accuracy: right diagnosis, asked the discriminating questions, correct resolution
- clarity: final explanation is plain-English, cause-and-effect, jargon-free, right length
- priority: ${s.urgency ? 'handled the deadline pressure (workaround-first, expectation setting)' : 'NOT APPLICABLE — return null for priority'}

Respond with ONLY a JSON object, no other text:
{"accuracy": {"grade": "...", "justification": "..."}, "clarity": {"grade": "...", "justification": "..."}, "priority": ${s.urgency ? '{"grade": "...", "justification": "..."}' : 'null'}, "jargonFlags": [{"quote": "exact words they used", "suggestion": "plainer alternative"}], "modelAnswer": "what an ideal handling looked like, 3-6 sentences", "overallFeedback": "2-3 sentences, direct and specific"}`

  const user = `TRANSCRIPT:\n${transcript.map(m => `${m.role === 'user' ? 'TRAINEE' : 'END USER'}: ${m.content}`).join('\n')}\n\nTRAINEE'S FINAL DIAGNOSIS AND EXPLANATION TO THE USER:\n${finalAnswer}`
  return { system, user }
}

export function buildQuizGradingRequest(q: QuizPrompt, answer: string): { system: string; user: string } {
  const system = `You are grading a short free-text answer in an IT troubleshooting theory course. ${GRADE_SCALE}
Grade two axes: accuracy (matches the ideal reasoning) and clarity (clear, concise, plain English).
Respond with ONLY a JSON object, no other text:
{"accuracy": {"grade": "...", "justification": "..."}, "clarity": {"grade": "...", "justification": "..."}, "feedback": "1-2 sentences"}`
  const user = `QUESTION: ${q.prompt}\nIDEAL ANSWER: ${q.idealAnswer}\nSTUDENT ANSWER: ${answer}`
  return { system, user }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- prompts`
Expected: 5 PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/prompts.ts src/lib/prompts.test.ts
git commit -m "feat: end-user role-play and grading prompt builders"
```

---

### Task 7: Grading response parsers

**Files:**
- Create: `src/lib/grading.ts`
- Test: `src/lib/grading.test.ts`

**Interfaces:**
- Consumes: `GradeReport`, `QuizGradeReport`, `Grade` from types
- Produces:

```ts
export function parseGradeReport(text: string): GradeReport | null
export function parseQuizGrade(text: string): QuizGradeReport | null
```
Both extract the first `{...}` JSON block from `text` (models sometimes wrap JSON in prose), validate the shape, and return `null` on anything invalid — callers handle the re-ask.

- [ ] **Step 1: Write the failing tests**

`src/lib/grading.test.ts`:
```ts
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- grading`
Expected: FAIL — cannot resolve `./grading`

- [ ] **Step 3: Implement `src/lib/grading.ts`**

```ts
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- grading`
Expected: 7 PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/grading.ts src/lib/grading.test.ts
git commit -m "feat: tolerant parsers for grading JSON"
```

---

### Task 8: Scenario chat page (the core screen)

**Files:**
- Create: `src/components/ChatThread.tsx`, `src/components/GradeReportView.tsx`
- Modify: `src/pages/ScenarioChat.tsx` (replace stub)
- Test: `src/pages/ScenarioChat.test.tsx`

**Interfaces:**
- Consumes: `getScenario`, `buildEndUserSystem`, `buildGradingRequest`, `parseGradeReport`, `chat` from claudeClient, storage (`getApiKey`, `getModel`, `getNotes`, `setNotes`, `saveScenarioResult`, `setLastScenario`)
- Produces:
  - `<ChatThread messages={ChatMessage[]} reporterName={string} />` — renders each message; assistant messages labeled with reporter name, user messages labeled "You"
  - `<GradeReportView report={GradeReport} onRetry={() => void} onNext={() => void} />` — three axis cards (axis name, grade, justification; priority card hidden when null), jargon-flag list, model answer, "Retry scenario" and "All scenarios" buttons
  - Page state machine: `phase: 'chat' | 'committing' | 'graded'`; textarea + Send; "Commit to resolution" switches to final-answer textarea + "Submit for grading"; grading failure re-asks once with the extra user message `Return ONLY the JSON object, no other text.`; API errors render the message "Request failed — your message is preserved." with a Retry button and the draft intact; notes scratchpad (textarea labeled "Your notes") persisted per scenario via storage; method-nudge panel: `<details><summary>Method nudge</summary>...</details>` with static Socratic prompts, collapsed by default

- [ ] **Step 1: Write the failing tests**

`src/pages/ScenarioChat.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ScenarioChat from './ScenarioChat'
import * as storage from '../lib/storage'
import { chat } from '../lib/claudeClient'

vi.mock('../lib/claudeClient', () => ({
  chat: vi.fn(),
  ClaudeApiError: class extends Error {},
}))

const gradeJson = JSON.stringify({
  accuracy: { grade: 'A', justification: 'nailed it' },
  clarity: { grade: 'B+', justification: 'nearly jargon-free' },
  priority: { grade: 'A-', justification: 'workaround first' },
  jargonFlags: [],
  modelAnswer: 'the ideal path',
  overallFeedback: 'well handled',
})

function setup() {
  storage.setApiKey('sk-test')
  return render(
    <MemoryRouter initialEntries={['/scenario/mac-slow']}>
      <Routes><Route path="/scenario/:id" element={<ScenarioChat />} /></Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => { localStorage.clear(); vi.mocked(chat).mockReset() })

describe('ScenarioChat', () => {
  it('shows the opening message and ticket header', () => {
    setup()
    expect(screen.getByText(/crawling ALL morning/)).toBeInTheDocument()
    expect(screen.getByText(/Presents to a client in 40 minutes/)).toBeInTheDocument()
  })

  it('sends a message and renders the end-user reply', async () => {
    vi.mocked(chat).mockResolvedValueOnce('Mostly Chrome I guess? And the fan is loud.')
    const user = userEvent.setup()
    setup()
    await user.type(screen.getByLabelText('Your message'), 'Is it slow everywhere or in one app?')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText(/Mostly Chrome I guess/)).toBeInTheDocument()
    expect(screen.getByText(/one app\?/)).toBeInTheDocument()
  })

  it('preserves the draft and offers Retry on API failure', async () => {
    vi.mocked(chat).mockRejectedValueOnce(new Error('boom'))
    const user = userEvent.setup()
    setup()
    await user.type(screen.getByLabelText('Your message'), 'hello?')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText(/Request failed — your message is preserved/)).toBeInTheDocument()
    expect(screen.getByLabelText('Your message')).toHaveValue('hello?')
  })

  it('commits, grades, saves the result, and shows the report', async () => {
    vi.mocked(chat).mockResolvedValueOnce(gradeJson)
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button', { name: 'Commit to resolution' }))
    await user.type(screen.getByLabelText('Your diagnosis and explanation to the user'),
      'One webpage was hogging your computer. Closing Chrome frees it up — your slides are safe.')
    await user.click(screen.getByRole('button', { name: 'Submit for grading' }))
    expect(await screen.findByText('nailed it')).toBeInTheDocument()
    expect(storage.getScenarioResult('mac-slow')?.gradeReport.accuracy.grade).toBe('A')
  })

  it('re-asks once when grading output is malformed', async () => {
    vi.mocked(chat)
      .mockResolvedValueOnce('sorry, here is prose instead of JSON')
      .mockResolvedValueOnce(gradeJson)
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button', { name: 'Commit to resolution' }))
    await user.type(screen.getByLabelText('Your diagnosis and explanation to the user'), 'Chrome tab was the hog.')
    await user.click(screen.getByRole('button', { name: 'Submit for grading' }))
    expect(await screen.findByText('nailed it')).toBeInTheDocument()
    expect(vi.mocked(chat)).toHaveBeenCalledTimes(2)
  })

  it('persists notes per scenario', async () => {
    const user = userEvent.setup()
    setup()
    await user.type(screen.getByLabelText('Your notes'), 'fan loud, chrome')
    expect(storage.getNotes('mac-slow')).toBe('fan loud, chrome')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- ScenarioChat`
Expected: FAIL — stub page has none of this

- [ ] **Step 3: Implement the components**

`src/components/ChatThread.tsx`:
```tsx
import type { ChatMessage } from '../data/types'

export default function ChatThread({ messages, reporterName }: { messages: ChatMessage[]; reporterName: string }) {
  return (
    <div className="chat-thread">
      {messages.map((m, i) => (
        <div key={i} className={`card chat-msg chat-${m.role}`}>
          <span className="dim mono">{m.role === 'assistant' ? reporterName : 'You'}: </span>
          {m.content}
        </div>
      ))}
    </div>
  )
}
```

`src/components/GradeReportView.tsx`:
```tsx
import type { GradeReport } from '../data/types'

function Axis({ label, grade, justification }: { label: string; grade: string; justification: string }) {
  return (
    <div className="card" style={{ flex: 1, textAlign: 'center' }}>
      <div className="dim">{label}</div>
      <div style={{ fontSize: '1.6em', fontWeight: 700 }}>{grade}</div>
      <div className="dim">{justification}</div>
    </div>
  )
}

export default function GradeReportView({ report, onRetry, onNext }: {
  report: GradeReport; onRetry: () => void; onNext: () => void
}) {
  return (
    <div>
      <div style={{ display: 'flex', gap: 10 }}>
        <Axis label="Accuracy" grade={report.accuracy.grade} justification={report.accuracy.justification} />
        <Axis label="Clarity" grade={report.clarity.grade} justification={report.clarity.justification} />
        {report.priority && <Axis label="Priority handling" grade={report.priority.grade} justification={report.priority.justification} />}
      </div>
      {report.jargonFlags.length > 0 && (
        <div className="card">
          <strong>Jargon flagged</strong>
          <ul>{report.jargonFlags.map((f, i) => (
            <li key={i}>&ldquo;{f.quote}&rdquo; → <em>{f.suggestion}</em></li>
          ))}</ul>
        </div>
      )}
      <div className="card"><strong>Model answer</strong><p>{report.modelAnswer}</p></div>
      <div className="card"><strong>Feedback</strong><p>{report.overallFeedback}</p></div>
      <button className="btn" onClick={onRetry}>Retry scenario</button>{' '}
      <button className="btn btn-primary" onClick={onNext}>All scenarios</button>
    </div>
  )
}
```

`src/pages/ScenarioChat.tsx`:
```tsx
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getScenario } from '../data/scenarios'
import { buildEndUserSystem, buildGradingRequest } from '../lib/prompts'
import { parseGradeReport } from '../lib/grading'
import { chat } from '../lib/claudeClient'
import * as storage from '../lib/storage'
import type { ChatMessage, GradeReport } from '../data/types'
import ChatThread from '../components/ChatThread'
import GradeReportView from '../components/GradeReportView'
import KeyGate from '../components/KeyGate'

export default function ScenarioChat() {
  const { id } = useParams()
  const navigate = useNavigate()
  const scenario = getScenario(id ?? '')
  const [messages, setMessages] = useState<ChatMessage[]>(
    () => scenario ? [{ role: 'assistant', content: scenario.openingMessage }] : [],
  )
  const [draft, setDraft] = useState('')
  const [notes, setNotesState] = useState(() => scenario ? storage.getNotes(scenario.id) : '')
  const [phase, setPhase] = useState<'chat' | 'committing' | 'graded'>('chat')
  const [finalAnswer, setFinalAnswer] = useState('')
  const [report, setReport] = useState<GradeReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!scenario) return <h2>Scenario not found</h2>

  async function send() {
    if (!draft.trim() || busy) return
    setBusy(true); setError(null)
    const next: ChatMessage[] = [...messages, { role: 'user', content: draft }]
    try {
      const reply = await chat({
        apiKey: storage.getApiKey()!, model: storage.getModel(),
        system: buildEndUserSystem(scenario!), messages: next,
      })
      setMessages([...next, { role: 'assistant', content: reply }])
      setDraft('')
      storage.setLastScenario(scenario!.id)
    } catch {
      setError('Request failed — your message is preserved.')
    } finally { setBusy(false) }
  }

  async function grade() {
    if (!finalAnswer.trim() || busy) return
    setBusy(true); setError(null)
    const { system, user } = buildGradingRequest(scenario!, messages, finalAnswer)
    try {
      const first = await chat({
        apiKey: storage.getApiKey()!, model: storage.getModel(), system,
        messages: [{ role: 'user', content: user }], maxTokens: 2048,
      })
      let parsed = parseGradeReport(first)
      if (!parsed) {
        const second = await chat({
          apiKey: storage.getApiKey()!, model: storage.getModel(), system,
          messages: [
            { role: 'user', content: user },
            { role: 'assistant', content: first },
            { role: 'user', content: 'Return ONLY the JSON object, no other text.' },
          ], maxTokens: 2048,
        })
        parsed = parseGradeReport(second)
        if (!parsed) {
          setError('Grading came back malformed. Raw feedback: ' + second)
          setBusy(false)
          return
        }
      }
      setReport(parsed)
      storage.saveScenarioResult({
        scenarioId: scenario!.id, gradeReport: parsed,
        transcript: [...messages, { role: 'user', content: finalAnswer }],
        completedAt: new Date().toISOString(),
      })
      setPhase('graded')
    } catch {
      setError('Request failed — your message is preserved.')
    } finally { setBusy(false) }
  }

  return (
    <div>
      <h2>Ticket #{String(scenario.number).padStart(3, '0')} — {scenario.title}</h2>
      <div className="card">
        <strong>{scenario.reporter.name}</strong> · {scenario.reporter.dept}
        {scenario.urgency && <span className="chip chip-urgent">🔥 {scenario.urgency}</span>}
        {scenario.twist && <span className="chip chip-warn">🧗 twist</span>}
      </div>
      <KeyGate>
        {phase === 'graded' && report ? (
          <GradeReportView report={report}
            onRetry={() => {
              setMessages([{ role: 'assistant', content: scenario.openingMessage }])
              setPhase('chat'); setReport(null); setFinalAnswer(''); setError(null)
            }}
            onNext={() => navigate('/scenarios')} />
        ) : (
          <div style={{ display: 'flex', gap: 14 }}>
            <div style={{ flex: 2 }}>
              <ChatThread messages={messages} reporterName={scenario.reporter.name} />
              {error && <div className="card"><span className="chip chip-urgent">{error}</span>{' '}
                <button className="btn" onClick={phase === 'chat' ? send : grade}>Retry</button></div>}
              {phase === 'chat' ? (
                <div>
                  <label htmlFor="draft">Your message</label>
                  <textarea id="draft" rows={3} value={draft} onChange={e => setDraft(e.target.value)}
                    placeholder="Ask a question, or explain your fix in plain English…" />
                  <p>
                    <button className="btn btn-primary" disabled={busy} onClick={send}>Send</button>{' '}
                    <button className="btn" onClick={() => setPhase('committing')}>Commit to resolution</button>
                  </p>
                </div>
              ) : (
                <div>
                  <label htmlFor="final">Your diagnosis and explanation to the user</label>
                  <textarea id="final" rows={5} value={finalAnswer} onChange={e => setFinalAnswer(e.target.value)}
                    placeholder="What was wrong, what you did, in words the user understands…" />
                  <p>
                    <button className="btn btn-primary" disabled={busy} onClick={grade}>Submit for grading</button>{' '}
                    <button className="btn" onClick={() => setPhase('chat')}>Back to chat</button>
                  </p>
                </div>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <div className="card">
                <label htmlFor="notes">Your notes</label>
                <textarea id="notes" rows={6} value={notes} onChange={e => {
                  setNotesState(e.target.value)
                  storage.setNotes(scenario.id, e.target.value)
                }} />
              </div>
              <details className="card">
                <summary>Method nudge</summary>
                <ul className="dim">
                  <li>Slice: device vs not-device — which have you ruled out?</li>
                  <li>What changed most recently?</li>
                  <li>Is there a deadline? Workaround before root cause?</li>
                  <li>One app or everything? One place or everywhere?</li>
                </ul>
              </details>
            </div>
          </div>
        )}
      </KeyGate>
    </div>
  )
}
```

Also append to `src/styles.css`:
```css
.chat-thread { margin-bottom: 12px; }
.chat-user { border-left: 3px solid var(--accent); }
.chat-assistant { border-left: 3px solid var(--warn); }
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: all PASS

- [ ] **Step 5: Manual smoke with a real key** *(manual, non-TDD)*

`npm run dev` → Settings → paste your real API key → open Ticket #001 → exchange 2-3 messages, commit, confirm a grade report renders. This validates the real fetch path and prompt quality.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: scenario chat page with role-play, grading, notes, method nudge"
```

---

### Task 9: Grade math + weak-area rollup

**Files:**
- Create: `src/lib/rollup.ts`
- Test: `src/lib/rollup.test.ts`

**Interfaces:**
- Consumes: `Grade`, `StoredScenarioResult`, `Scenario` from types
- Produces:

```ts
export function gradeToPoints(g: Grade): number
// A=4, A-=3.7, B+=3.3, B=3, B-=2.7, C+=2.3, C=2, C-=1.7, D=1, F=0
export interface WeakArea { label: string; avgPoints: number; count: number }
export function weakAreas(results: StoredScenarioResult[], scenarios: Scenario[]): WeakArea[]
// One entry per domain that has results ("Mac", "Network", "Workspace") using
// average of accuracy+clarity(+priority when present) points, plus one entry
// per axis across all results ("Accuracy", "Clarity", "Priority handling").
// Sorted ascending by avgPoints (weakest first). Empty input → [].
```

- [ ] **Step 1: Write the failing tests**

`src/lib/rollup.test.ts`:
```ts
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
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- rollup`
Expected: FAIL — cannot resolve `./rollup`

- [ ] **Step 3: Implement `src/lib/rollup.ts`**

```ts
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
    .map(([label, pts]) => ({
      label,
      avgPoints: Math.round((pts.reduce((a, b) => a + b, 0) / pts.length) * 100) / 100,
      count: pts.length,
    }))
    .sort((a, b) => a.avgPoints - b.avgPoints)
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- rollup`
Expected: 3 PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/rollup.ts src/lib/rollup.test.ts
git commit -m "feat: grade points and weak-area rollup"
```

---

### Task 10: Scenario picker page

**Files:**
- Modify: `src/pages/ScenarioList.tsx` (replace stub)
- Test: `src/pages/ScenarioList.test.tsx`

**Interfaces:**
- Consumes: `scenarios` from data, `getScenarioResult` from storage
- Produces: filter buttons "All", "Mac", "Network", "Workspace"; per-scenario card linking to `/scenario/:id` showing ticket number, title, reporter, urgency chip (🔥 + text) when set, twist chip (🧗 basic steps won't fix it) when set, and a grade chip like `A- / B+` (accuracy/clarity) when a stored result exists, else "not attempted"

- [ ] **Step 1: Write the failing tests**

`src/pages/ScenarioList.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ScenarioList from './ScenarioList'
import * as storage from '../lib/storage'

beforeEach(() => localStorage.clear())

const setup = () => render(<MemoryRouter><ScenarioList /></MemoryRouter>)

describe('ScenarioList', () => {
  it('lists all scenarios with links', () => {
    setup()
    const link = screen.getByRole('link', { name: /My Mac is SO slow today/ })
    expect(link).toHaveAttribute('href', '#/scenario/mac-slow')
    expect(screen.getAllByText(/not attempted/).length).toBeGreaterThanOrEqual(4)
  })

  it('filters by domain', async () => {
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button', { name: 'Network' }))
    expect(screen.queryByText(/My Mac is SO slow today/)).not.toBeInTheDocument()
  })

  it('shows grade chip when a result exists', () => {
    storage.saveScenarioResult({
      scenarioId: 'mac-slow',
      gradeReport: {
        accuracy: { grade: 'A-', justification: '' }, clarity: { grade: 'B+', justification: '' },
        priority: null, jargonFlags: [], modelAnswer: '', overallFeedback: '',
      },
      transcript: [], completedAt: '2026-08-08T12:00:00Z',
    })
    setup()
    expect(screen.getByText('A- / B+')).toBeInTheDocument()
  })
})
```

Note: `MemoryRouter` renders `Link` hrefs as `/scenario/mac-slow` (no `#`). If the first assertion fails on the `#` prefix, assert `toHaveAttribute('href', '/scenario/mac-slow')` instead — the hash comes from HashRouter in `App.tsx`, not from the page.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- ScenarioList`
Expected: FAIL — stub renders only a heading

- [ ] **Step 3: Implement `src/pages/ScenarioList.tsx`**

```tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { scenarios } from '../data/scenarios'
import { getScenarioResult } from '../lib/storage'
import type { Domain } from '../data/types'

const FILTERS: { label: string; domain: Domain | null }[] = [
  { label: 'All', domain: null }, { label: 'Mac', domain: 'mac' },
  { label: 'Network', domain: 'network' }, { label: 'Workspace', domain: 'workspace' },
]

export default function ScenarioList() {
  const [filter, setFilter] = useState<Domain | null>(null)
  const visible = scenarios.filter(s => !filter || s.domain === filter)
  return (
    <div>
      <h2>Scenarios</h2>
      <p>
        {FILTERS.map(f => (
          <button key={f.label} className={`btn ${filter === f.domain ? 'btn-primary' : ''}`}
            onClick={() => setFilter(f.domain)} style={{ marginRight: 6 }}>{f.label}</button>
        ))}
      </p>
      {visible.map(s => {
        const r = getScenarioResult(s.id)
        return (
          <div className="card" key={s.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>
              <Link to={`/scenario/${s.id}`}>
                <strong>#{String(s.number).padStart(3, '0')} {s.title}</strong>
              </Link>
              <span className="dim"> · {s.reporter.name}, {s.reporter.dept}</span>
            </span>
            <span>
              {s.urgency && <span className="chip chip-urgent">🔥 {s.urgency}</span>}
              {s.twist && <span className="chip chip-warn">🧗 basic steps won&rsquo;t fix it</span>}
              {r
                ? <span className="chip chip-ok">{r.gradeReport.accuracy.grade} / {r.gradeReport.clarity.grade}</span>
                : <span className="chip">not attempted</span>}
            </span>
          </div>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- ScenarioList`
Expected: 3 PASS

- [ ] **Step 5: Commit**

```bash
git add src/pages/ScenarioList.tsx src/pages/ScenarioList.test.tsx
git commit -m "feat: scenario picker with domain filters and grade chips"
```

---

### Task 11: Glossary data + Jargon component + glossary pages

**Files:**
- Create: `src/data/glossary.ts`, `src/components/Jargon.tsx`
- Modify: `src/pages/Glossary.tsx`, `src/pages/GlossaryEntryPage.tsx` (replace stubs)
- Test: `src/components/Jargon.test.tsx`, `src/pages/Glossary.test.tsx`

**Interfaces:**
- Consumes: `GlossaryEntry` from types
- Produces:
  - `export const glossary: GlossaryEntry[]` and `export function getEntry(slug: string): GlossaryEntry | undefined` from `src/data/glossary.ts`
  - `<Jargon slug="dns">DNS</Jargon>` — renders children in a dotted-underline span; on hover (mouseEnter/mouseLeave) or focus shows a tooltip with the entry's `levelOne` text; clicking navigates to `/glossary/:slug`. Unknown slug renders children plain (no crash).
  - Glossary page: search input labeled "Search terms" filtering by term substring; each term links to its entry page. Entry page: term, levelOne, full, links list, back link.

- [ ] **Step 1: Write the failing tests**

`src/components/Jargon.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Jargon from './Jargon'

const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('Jargon', () => {
  it('shows the level-one definition on hover', async () => {
    const user = userEvent.setup()
    wrap(<p>Check the <Jargon slug="dns">DNS</Jargon> setting</p>)
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    await user.hover(screen.getByText('DNS'))
    expect(screen.getByRole('tooltip')).toHaveTextContent(/phone book/i)
  })

  it('links to the glossary entry', () => {
    wrap(<Jargon slug="dns">DNS</Jargon>)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/glossary/dns')
  })

  it('renders plain text for unknown slugs', () => {
    wrap(<Jargon slug="nope">mystery</Jargon>)
    expect(screen.getByText('mystery')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
```

`src/pages/Glossary.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Glossary from './Glossary'
import { glossary } from '../data/glossary'

describe('Glossary', () => {
  it('has at least 25 entries, all complete', () => {
    expect(glossary.length).toBeGreaterThanOrEqual(25)
    for (const e of glossary) {
      expect(e.levelOne.length, e.slug).toBeGreaterThan(15)
      expect(e.full.length, e.slug).toBeGreaterThan(30)
      expect(e.links.length, e.slug).toBeGreaterThanOrEqual(1)
    }
  })

  it('search filters the list', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><Glossary /></MemoryRouter>)
    await user.type(screen.getByLabelText('Search terms'), 'DNS')
    expect(screen.getByRole('link', { name: /DNS/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^VPN/ })).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- Jargon Glossary`
Expected: FAIL — modules unresolved

- [ ] **Step 3: Create `src/data/glossary.ts`** *(content step — all 28 entries below, complete)*

```ts
import type { GlossaryEntry } from './types'

const wp = (t: string) => `https://en.wikipedia.org/wiki/${t}`
const e = (term: string, slug: string, levelOne: string, full: string, links: GlossaryEntry['links']): GlossaryEntry =>
  ({ term, slug, levelOne, full, links })

export const glossary: GlossaryEntry[] = [
  e('DNS', 'dns', 'The internet\'s phone book — turns names like drive.google.com into the numeric addresses computers actually use.', 'When DNS fails, names stop resolving: sites "don\'t exist" even though the network is fine. Classic symptom: some things work by number but nothing works by name.', [{ label: 'Wikipedia: DNS', url: wp('Domain_Name_System') }]),
  e('IP address', 'ip-address', 'A device\'s street address on the network — where other machines send its mail.', 'Every device gets one (usually automatically, via DHCP). Two devices claiming the same address, or a device with a stale one, causes weird one-machine-only outages.', [{ label: 'Wikipedia: IP address', url: wp('IP_address') }]),
  e('DHCP', 'dhcp', 'The system that automatically hands out network addresses so nobody sets them by hand.', 'Devices "lease" an address for a while. After outages or long uptimes, a device or printer can end up with a different address than before — anything pointing at the old one breaks.', [{ label: 'Wikipedia: DHCP', url: wp('Dynamic_Host_Configuration_Protocol') }]),
  e('VPN', 'vpn', 'A secure tunnel from your computer into the company network, needed to reach internal-only tools.', 'If the tunnel is down, internal apps fail while the public internet works fine — the classic split. Expired passwords and logged-out VPN clients are everyday causes.', [{ label: 'Wikipedia: VPN', url: wp('Virtual_private_network') }]),
  e('Router', 'router', 'The box that connects your network to other networks (like the internet) and directs traffic between them.', 'If the router is down, everyone loses internet at once. One person down = probably not the router.', [{ label: 'Wikipedia: Router', url: wp('Router_(computing)') }]),
  e('Switch', 'switch', 'The box that connects wired devices in the same office together, one cable per port.', 'A dead switch port takes out exactly one wall jack — which is why "only my desk is down" points at cable, jack, or switch port.', [{ label: 'Wikipedia: Network switch', url: wp('Network_switch') }]),
  e('Access point (WAP)', 'wap', 'The box that broadcasts Wi-Fi in one area of the building.', 'Offices have many; your device hops between them as you move. If Wi-Fi fails in ONE room for EVERYONE, suspect that room\'s access point, not anyone\'s laptop.', [{ label: 'Wikipedia: Wireless access point', url: wp('Wireless_access_point') }]),
  e('SSID', 'ssid', 'The name of a Wi-Fi network — what you pick from the Wi-Fi list.', 'One SSID is usually broadcast by many access points. Joining the guest SSID by accident is a common "I\'m connected but nothing internal works" cause.', [{ label: 'Wikipedia: SSID', url: wp('Service_set_(802.11_network)') }]),
  e('Ethernet', 'ethernet', 'Wired networking — the cable with the clicky plug.', 'More reliable than Wi-Fi, but cables and wall jacks fail physically: bent pins, crushed cords, loose plugs. Swapping the cable is the 10-second test.', [{ label: 'Wikipedia: Ethernet', url: wp('Ethernet') }]),
  e('Print queue', 'print-queue', 'The waiting line of documents your computer holds for a printer.', 'When a printer moves or changes address, the queue keeps pointing at the old location and shows "offline". Removing and re-adding the printer rebuilds it. A stuck job can also block everything behind it.', [{ label: 'Wikipedia: Print server', url: wp('Print_server') }]),
  e('Process', 'process', 'One running program, as the computer sees it. One app can run several.', 'A single runaway process can consume the machine\'s attention and make everything feel slow. Activity Monitor lists them all with their usage.', [{ label: 'Wikipedia: Process', url: wp('Process_(computing)') }]),
  e('CPU', 'cpu', 'The computer\'s brain — does the actual thinking. Busy brain = slow, hot, loud fans.', 'When CPU sits at 100%, everything queues behind the hog. Find the hog (Activity Monitor on a Mac) rather than blaming the whole machine.', [{ label: 'Wikipedia: CPU', url: wp('Central_processing_unit') }]),
  e('RAM (memory)', 'ram', 'The computer\'s desk space — where open apps keep what they\'re working on right now.', 'Too many open apps/tabs = crowded desk = constant shuffling = slowness. Different from storage: RAM empties when you restart; your files live in storage.', [{ label: 'Wikipedia: RAM', url: wp('Random-access_memory') }]),
  e('Storage (disk)', 'storage', 'The computer\'s filing cabinet — where files live permanently.', 'A nearly-full disk makes macOS misbehave (slowness, failed saves, "startup disk almost full"). Files in the Trash still take up space until it\'s emptied.', [{ label: 'Apple: Free up storage', url: 'https://support.apple.com/en-us/102624' }]),
  e('Activity Monitor', 'activity-monitor', 'The Mac app that shows every running program and how much brain/desk-space each is using.', 'The first stop for "why is my Mac slow" — sort by CPU or Memory and the hog floats to the top. Found in Applications > Utilities.', [{ label: 'Apple: Activity Monitor', url: 'https://support.apple.com/guide/activity-monitor/welcome/mac' }]),
  e('Cache', 'cache', 'Saved copies of things a program already fetched, kept to be faster next time.', 'When a cache holds a stale or broken copy, you see old or broken content. Clearing it forces a fresh copy — the classic browser fix.', [{ label: 'Wikipedia: Cache', url: wp('Cache_(computing)') }]),
  e('Browser extension', 'extension', 'A small add-on that changes how your browser behaves.', 'Extensions run inside every page and can slow, break, or redirect the whole browser. Testing in a private window (which disables most of them) is the fastest isolation step.', [{ label: 'Wikipedia: Browser extension', url: wp('Browser_extension') }]),
  e('Incognito / private window', 'incognito', 'A browser window with no history, no login cookies, and most extensions off.', 'A clean-room test: if the problem vanishes in a private window, blame an extension, stale cache, or logged-in state — not the site or the network.', [{ label: 'Google: Browse in Incognito', url: 'https://support.google.com/chrome/answer/95464' }]),
  e('Browser profile', 'profile', 'A separate identity inside the browser — its own logins, bookmarks, and extensions.', 'Work vs personal profiles keep accounts apart; a corrupted or wrong-account profile causes "I\'m signed in but can\'t see anything" tickets.', [{ label: 'Google: Chrome profiles', url: 'https://support.google.com/chrome/answer/2364824' }]),
  e('Quarantine (email)', 'quarantine', 'A holding pen where the company mail filter keeps suspicious messages before they reach any inbox.', 'Messages in admin quarantine never appear in the user\'s Spam folder — searching the mailbox finds nothing. Admins can view, release, and allow-list from the Google Admin console.', [{ label: 'Google: Email quarantine', url: 'https://support.google.com/a/answer/6104172' }]),
  e('Allowlist', 'allowlist', 'A trusted-senders list that tells the filter "always let this through."', 'The follow-up fix after releasing a wrongly-quarantined message, so the same sender doesn\'t get caught next week. (Opposite: blocklist.)', [{ label: 'Google: Allowlists', url: 'https://support.google.com/a/answer/60752' }]),
  e('Spam filter', 'spam-filter', 'Software that judges every incoming email and diverts junk or suspicious mail.', 'Filters act at two levels: the user\'s Spam folder, and the company-wide quarantine users can\'t see. "The email never arrived" often means the filter judged wrong.', [{ label: 'Wikipedia: Email filtering', url: wp('Email_filtering') }]),
  e('Drive for desktop (sync client)', 'sync-client', 'The program that keeps a folder on your computer matched with Google Drive in the cloud.', 'If it\'s paused, signed out, or erroring, local edits quietly stop uploading — "my changes disappeared" for everyone else. Its menu-bar icon shows sync state.', [{ label: 'Google: Drive for desktop', url: 'https://support.google.com/drive/answer/10838124' }]),
  e('Version history', 'version-history', 'Google Docs/Sheets\' built-in time machine — every past state of the file, restorable.', 'The answer to "someone overwrote my work". File > Version history > See version history, pick a time, restore. Nothing in a Workspace doc is truly lost.', [{ label: 'Google: Version history', url: 'https://support.google.com/docs/answer/190843' }]),
  e('Sharing permissions', 'permissions', 'Who can see or edit a file, set per-person or per-link.', '"I can\'t open it" usually means viewer-vs-editor or wrong-account, not a broken file. Check which Google account the user is signed into first.', [{ label: 'Google: Share files', url: 'https://support.google.com/drive/answer/2494822' }]),
  e('SSO (single sign-on)', 'sso', 'One company login that opens many apps — sign in once, get into email, Jira, and the rest.', 'When SSO breaks, users can\'t get into ANY connected app. The login is checked by the identity provider (at this job: Rippling), so that\'s where to look.', [{ label: 'Wikipedia: SSO', url: wp('Single_sign-on') }]),
  e('IdP (identity provider)', 'idp', 'The service that owns company logins and vouches for you to every other app.', 'Rippling plays this role here: apps redirect to it to check who you are. Account disabled or group membership wrong at the IdP = locked out everywhere.', [{ label: 'Wikipedia: Identity provider', url: wp('Identity_provider') }]),
  e('MDM (mobile device management)', 'mdm', 'The company\'s remote control for its laptops — pushes settings, software, and security policies.', 'Rippling MDM enrolls each Mac so IT can configure and protect it remotely. An unenrolled or mis-enrolled device misses Wi-Fi profiles, certificates, and policies — causing "it works on her Mac but not mine".', [{ label: 'Wikipedia: MDM', url: wp('Mobile_device_management') }]),
  e('Escalation', 'escalation', 'Handing a ticket to the next level — a vendor, a specialist, or a repair — because it\'s beyond what you can fix.', 'Not failure: recognizing a hardware fault or vendor outage quickly and escalating WITH good notes (what you ruled out, exact symptoms) is senior behavior. Pair it with a workaround so the user keeps working.', [{ label: 'Wikipedia: Escalation management', url: wp('Escalation_management') }]),
]

export function getEntry(slug: string): GlossaryEntry | undefined {
  return glossary.find(g => g.slug === slug)
}
```

- [ ] **Step 4: Implement `src/components/Jargon.tsx`**

```tsx
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getEntry } from '../data/glossary'

export default function Jargon({ slug, children }: { slug: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const entry = getEntry(slug)
  if (!entry) return <>{children}</>
  return (
    <span className="jargon" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Link to={`/glossary/${slug}`} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
        {children}
      </Link>
      {open && <span role="tooltip" className="jargon-tip">{entry.levelOne} <em className="dim">Click for more.</em></span>}
    </span>
  )
}
```

Append to `src/styles.css`:
```css
.jargon { position: relative; }
.jargon > a { color: inherit; text-decoration: underline dotted var(--accent); text-underline-offset: 3px; }
.jargon-tip { position: absolute; left: 0; top: 1.5em; z-index: 10; width: 260px;
  background: var(--panel2); border: 1px solid var(--accent); border-radius: 6px;
  padding: 8px 10px; font-size: 13px; }
```

- [ ] **Step 5: Implement the glossary pages**

`src/pages/Glossary.tsx`:
```tsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { glossary } from '../data/glossary'

export default function Glossary() {
  const [q, setQ] = useState('')
  const visible = glossary.filter(g => g.term.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <h2>Glossary</h2>
      <label htmlFor="gsearch">Search terms</label>
      <input id="gsearch" value={q} onChange={e => setQ(e.target.value)} placeholder="dns, cache, quarantine…" />
      {visible.map(g => (
        <div className="card" key={g.slug}>
          <Link to={`/glossary/${g.slug}`}><strong>{g.term}</strong></Link>
          <div className="dim">{g.levelOne}</div>
        </div>
      ))}
    </div>
  )
}
```

`src/pages/GlossaryEntryPage.tsx`:
```tsx
import { useParams, Link } from 'react-router-dom'
import { getEntry } from '../data/glossary'

export default function GlossaryEntryPage() {
  const { slug } = useParams()
  const entry = getEntry(slug ?? '')
  if (!entry) return <h2>Term not found</h2>
  return (
    <div>
      <h2>{entry.term}</h2>
      <div className="card"><strong>In one line:</strong> {entry.levelOne}</div>
      <div className="card">{entry.full}</div>
      <div className="card">
        <strong>Go deeper</strong>
        <ul>{entry.links.map(l => (
          <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></li>
        ))}</ul>
      </div>
      <Link className="btn" to="/glossary">← All terms</Link>
    </div>
  )
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test`
Expected: all PASS

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: glossary data, Jargon hover component, glossary pages"
```

---

### Task 12: Course engine + "Slice the Pie" course

**Files:**
- Create: `src/data/courses/slice-the-pie.tsx`, `src/data/courses/index.ts`
- Modify: `src/pages/Courses.tsx`, `src/pages/CoursePlayer.tsx` (replace stubs)
- Test: `src/data/courses/courses.test.ts`, `src/pages/CoursePlayer.test.tsx`

**Interfaces:**
- Consumes: `Course`, `QuizPrompt`, `QuizGradeReport` from types; `buildQuizGradingRequest`, `parseQuizGrade`, `chat`, storage (`saveQuizResult`, `getQuizResult`), `Jargon`, `KeyGate`
- Produces:
  - `export const courses: Course[]` and `export function getCourse(id: string): Course | undefined` from `src/data/courses/index.ts`
  - Courses page: card per course (title, tagline, "Quiz done" chip when a stored quiz result exists) linking to `/course/:id`
  - CoursePlayer: shows `screens[i]` with heading + body, progress dots (`● ○ ○`), Back/Next buttons; after the last screen, Next becomes "Start quiz"; quiz shows one prompt at a time with a textarea labeled "Your answer" and "Submit answer" button → LLM-graded (same malformed-retry rule as Task 8: one re-ask with `Return ONLY the JSON object, no other text.`) → shows accuracy/clarity grades + feedback + "Next question"; after the final prompt, saves `StoredQuizResult` and shows a summary list of grades

- [ ] **Step 1: Write the failing tests**

`src/data/courses/courses.test.ts`:
```ts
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
})
```

`src/pages/CoursePlayer.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import CoursePlayer from './CoursePlayer'
import * as storage from '../lib/storage'
import { chat } from '../lib/claudeClient'
import { getCourse } from '../data/courses'

vi.mock('../lib/claudeClient', () => ({ chat: vi.fn(), ClaudeApiError: class extends Error {} }))

const quizJson = JSON.stringify({
  accuracy: { grade: 'A', justification: 'right split' },
  clarity: { grade: 'A-', justification: 'clear' },
  feedback: 'good instinct',
})

function setup() {
  storage.setApiKey('sk-test')
  return render(
    <MemoryRouter initialEntries={['/course/slice-the-pie']}>
      <Routes><Route path="/course/:id" element={<CoursePlayer />} /></Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => { localStorage.clear(); vi.mocked(chat).mockReset() })

describe('CoursePlayer', () => {
  it('walks screens with Next and reaches the quiz', async () => {
    const user = userEvent.setup()
    setup()
    const course = getCourse('slice-the-pie')!
    expect(screen.getByRole('heading', { name: course.screens[0].heading })).toBeInTheDocument()
    for (let i = 1; i < course.screens.length; i++) {
      await user.click(screen.getByRole('button', { name: 'Next' }))
    }
    await user.click(screen.getByRole('button', { name: 'Start quiz' }))
    expect(screen.getByText(course.quiz[0].prompt)).toBeInTheDocument()
  })

  it('grades a quiz answer and saves results after the last prompt', async () => {
    vi.mocked(chat).mockResolvedValue(quizJson)
    const user = userEvent.setup()
    setup()
    const course = getCourse('slice-the-pie')!
    for (let i = 1; i < course.screens.length; i++) {
      await user.click(screen.getByRole('button', { name: 'Next' }))
    }
    await user.click(screen.getByRole('button', { name: 'Start quiz' }))
    for (const _q of course.quiz) {
      await user.type(screen.getByLabelText('Your answer'), 'Ask whether it happens for others too.')
      await user.click(screen.getByRole('button', { name: 'Submit answer' }))
      expect(await screen.findByText('good instinct')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /Next question|Finish/ }))
    }
    expect(storage.getQuizResult('slice-the-pie')?.grades).toHaveLength(course.quiz.length)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- courses CoursePlayer`
Expected: FAIL — modules unresolved

- [ ] **Step 3: Create `src/data/courses/slice-the-pie.tsx`** *(content step — complete)*

```tsx
import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const sliceThePie: Course = {
  id: 'slice-the-pie',
  title: 'Slice the Pie',
  tagline: 'Halve the problem space with every question.',
  screens: [
    {
      heading: 'One question, half the suspects',
      body: <p>Don&rsquo;t guess at fixes. Ask the question that <strong>eliminates half of what could be wrong</strong>. Then ask again. Three good slices beat thirty random fixes.</p>,
    },
    {
      heading: 'Slice 1: Device — or not device?',
      body: <p>Does it happen <strong>only on this machine</strong>? Ask: does a coworker see it too? Does it happen on your phone? In another room? If others see it → stop debugging the laptop. Look at the <Jargon slug="wap">access point</Jargon>, the <Jargon slug="router">router</Jargon>, the service itself.</p>,
    },
    {
      heading: 'Slice 2: Hardware — or software?',
      body: <p>If it IS the device: does the <em>pattern</em> track something physical? Dies only on battery, crashes when the lid moves, works when plugged in → hardware. Survives in another user account or after an update → software.</p>,
    },
    {
      heading: 'Slice 3: OS — or one app?',
      body: <p>If it&rsquo;s software: <strong>one app or everything?</strong> Only Excel crashes → Excel-level (update, reinstall). Everything is slow → system-level: a runaway <Jargon slug="process">process</Jargon> eating <Jargon slug="cpu">CPU</Jargon>, full <Jargon slug="storage">storage</Jargon>, too little free <Jargon slug="ram">memory</Jargon>.</p>,
    },
    {
      heading: 'The questions that slice',
      body: <ul>
        <li>&ldquo;Does it happen for anyone else?&rdquo; (device vs not)</li>
        <li>&ldquo;What changed most recently?&rdquo; (points at the cause)</li>
        <li>&ldquo;Does it happen everywhere, or just here?&rdquo; (location)</li>
        <li>&ldquo;One app, or everything?&rdquo; (scope)</li>
        <li>&ldquo;Plugged in, or on battery?&rdquo; (power/hardware)</li>
      </ul>,
    },
    {
      heading: 'When slicing misleads',
      body: <p>Intermittent faults, two overlapping problems, or lying symptoms can survive your slices. If two slices contradict each other, stop slicing — switch method: walk the path end-to-end instead (see the Network Paths course), or reproduce the failure on demand first.</p>,
    },
  ],
  quiz: [
    {
      prompt: '"The internet is down!" says one user. What is your very first slicing question, and what does each answer tell you?',
      idealAnswer: 'Ask whether anyone else is affected / does it fail on another device. If others are down too, it\'s the network side (access point, router, ISP), not their machine. If it\'s only them, focus on their device or its connection.',
    },
    {
      prompt: 'A MacBook restarts randomly. It never happens while plugged in at the desk. Which side of which slice does that pattern point to, and why?',
      idealAnswer: 'Hardware — the pattern tracks power/battery, something physical, not any app or OS behavior. On-battery-only failures point at a failing battery, so verify battery health and plan a repair rather than reinstalling software.',
    },
    {
      prompt: 'A user says everything is slow. What single scope question do you ask next, and name one system-level cause for each possible answer.',
      idealAnswer: 'Ask: one app or everything? If one app — that app is hung or outdated (quit/update it). If everything — system level: a runaway process pinning the CPU, nearly-full disk, or too many apps crowding memory.',
    },
  ],
}
```

- [ ] **Step 4: Create `src/data/courses/index.ts`**

```ts
import type { Course } from '../types'
import { sliceThePie } from './slice-the-pie'

export const courses: Course[] = [sliceThePie]

export function getCourse(id: string): Course | undefined {
  return courses.find(c => c.id === id)
}
```

(Task 13 appends the other three courses to this array.)

- [ ] **Step 5: Implement `src/pages/Courses.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { courses } from '../data/courses'
import { getQuizResult } from '../lib/storage'

export default function Courses() {
  return (
    <div>
      <h2>Courses</h2>
      {courses.map(c => (
        <div className="card" key={c.id}>
          <Link to={`/course/${c.id}`}><strong>{c.title}</strong></Link>
          {getQuizResult(c.id) && <span className="chip chip-ok">Quiz done</span>}
          <div className="dim">{c.tagline}</div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 6: Implement `src/pages/CoursePlayer.tsx`**

```tsx
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getCourse } from '../data/courses'
import { buildQuizGradingRequest } from '../lib/prompts'
import { parseQuizGrade } from '../lib/grading'
import { chat } from '../lib/claudeClient'
import * as storage from '../lib/storage'
import type { QuizGradeReport } from '../data/types'
import KeyGate from '../components/KeyGate'

export default function CoursePlayer() {
  const { id } = useParams()
  const course = getCourse(id ?? '')
  const [screen, setScreen] = useState(0)
  const [mode, setMode] = useState<'screens' | 'quiz' | 'done'>('screens')
  const [qIndex, setQIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [current, setCurrent] = useState<QuizGradeReport | null>(null)
  const [grades, setGrades] = useState<{ prompt: string; report: QuizGradeReport }[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!course) return <h2>Course not found</h2>

  async function submit() {
    if (!answer.trim() || busy) return
    setBusy(true); setError(null)
    const q = course!.quiz[qIndex]
    const { system, user } = buildQuizGradingRequest(q, answer)
    try {
      const first = await chat({
        apiKey: storage.getApiKey()!, model: storage.getModel(), system,
        messages: [{ role: 'user', content: user }],
      })
      let parsed = parseQuizGrade(first)
      if (!parsed) {
        const second = await chat({
          apiKey: storage.getApiKey()!, model: storage.getModel(), system,
          messages: [
            { role: 'user', content: user },
            { role: 'assistant', content: first },
            { role: 'user', content: 'Return ONLY the JSON object, no other text.' },
          ],
        })
        parsed = parseQuizGrade(second)
        if (!parsed) { setError('Grading came back malformed: ' + second); setBusy(false); return }
      }
      setCurrent(parsed)
    } catch {
      setError('Request failed — your answer is preserved.')
    } finally { setBusy(false) }
  }

  function nextQuestion() {
    const updated = [...grades, { prompt: course!.quiz[qIndex].prompt, report: current! }]
    setGrades(updated)
    setCurrent(null); setAnswer('')
    if (qIndex + 1 < course!.quiz.length) { setQIndex(qIndex + 1) }
    else {
      storage.saveQuizResult({ courseId: course!.id, grades: updated, completedAt: new Date().toISOString() })
      setMode('done')
    }
  }

  if (mode === 'screens') {
    const s = course.screens[screen]
    const last = screen === course.screens.length - 1
    return (
      <div>
        <h2>{course.title}</h2>
        <p className="mono dim">{course.screens.map((_, i) => (i === screen ? '●' : '○')).join(' ')}</p>
        <div className="card">
          <h3>{s.heading}</h3>
          {s.body}
        </div>
        <button className="btn" disabled={screen === 0} onClick={() => setScreen(screen - 1)}>Back</button>{' '}
        {last
          ? <button className="btn btn-primary" onClick={() => setMode('quiz')}>Start quiz</button>
          : <button className="btn btn-primary" onClick={() => setScreen(screen + 1)}>Next</button>}
      </div>
    )
  }

  if (mode === 'done') {
    return (
      <div>
        <h2>{course.title} — quiz complete</h2>
        {grades.map((g, i) => (
          <div className="card" key={i}>
            <div className="dim">{g.prompt}</div>
            <span className="chip chip-ok">Accuracy {g.report.accuracy.grade}</span>
            <span className="chip chip-ok">Clarity {g.report.clarity.grade}</span>
          </div>
        ))}
        <Link className="btn btn-primary" to="/courses">All courses</Link>
      </div>
    )
  }

  const q = course.quiz[qIndex]
  return (
    <div>
      <h2>{course.title} — quiz {qIndex + 1}/{course.quiz.length}</h2>
      <KeyGate>
        <div className="card"><p>{q.prompt}</p></div>
        {error && <div className="card"><span className="chip chip-urgent">{error}</span>{' '}
          <button className="btn" onClick={submit}>Retry</button></div>}
        {current ? (
          <div className="card">
            <span className="chip chip-ok">Accuracy {current.accuracy.grade}</span>
            <span className="chip chip-ok">Clarity {current.clarity.grade}</span>
            <p>{current.feedback}</p>
            <p className="dim">{current.accuracy.justification} · {current.clarity.justification}</p>
            <button className="btn btn-primary" onClick={nextQuestion}>
              {qIndex + 1 < course.quiz.length ? 'Next question' : 'Finish'}
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="qanswer">Your answer</label>
            <textarea id="qanswer" rows={4} value={answer} onChange={e => setAnswer(e.target.value)} />
            <p><button className="btn btn-primary" disabled={busy} onClick={submit}>Submit answer</button></p>
          </div>
        )}
      </KeyGate>
    </div>
  )
}
```

- [ ] **Step 7: Run tests to verify they pass**

Run: `npm test`
Expected: all PASS

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: course engine with LLM-graded recall quizzes; Slice the Pie course"
```

---

### Task 13: Remaining three courses

**Files:**
- Create: `src/data/courses/network-paths.tsx`, `src/data/courses/six-step.tsx`, `src/data/courses/triage.tsx`
- Modify: `src/data/courses/index.ts` (add to array)
- Test: existing `src/data/courses/courses.test.ts` (already validates all courses; add one assertion)

**Interfaces:**
- Consumes: `Course` type, `Jargon` component
- Produces: courses with ids `network-paths`, `six-step`, `triage` in the `courses` array

- [ ] **Step 1: Extend the failing test** — add to `courses.test.ts`:

```ts
  it('contains all four v1 courses', () => {
    expect(courses.map(c => c.id).sort()).toEqual(['network-paths', 'six-step', 'slice-the-pie', 'triage'])
  })
```

Run: `npm test -- courses` → Expected: FAIL (only slice-the-pie exists)

- [ ] **Step 2: Create `src/data/courses/network-paths.tsx`** *(content step — complete)*

```tsx
import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const networkPaths: Course = {
  id: 'network-paths',
  title: 'Network Paths',
  tagline: 'Top-down, bottom-up, or split the middle.',
  screens: [
    {
      heading: 'A connection is a chain',
      body: <p>Every &ldquo;can&rsquo;t reach X&rdquo; travels a chain: <strong>cable/Wi-Fi → local network → address lookup → tunnel (if any) → the service itself</strong>. The fault is one link. Your job: find which, fast.</p>,
    },
    {
      heading: 'Bottom-up: when NOTHING works',
      body: <p>Start at the physical end. Is Wi-Fi connected to the right <Jargon slug="ssid">network name</Jargon>? Is the <Jargon slug="ethernet">cable</Jargon> seated — swap it, try another jack. One desk dead → cable, jack, or <Jargon slug="switch">switch</Jargon> port. Whole room dead → that room&rsquo;s <Jargon slug="wap">access point</Jargon>.</p>,
    },
    {
      heading: 'Top-down: when ONE thing fails',
      body: <p>Internet fine, but one app or site fails? Start at the top. Wrong account? Service outage (check its status page)? Internal-only tool → is the <Jargon slug="vpn">VPN</Jargon> connected? Fails by name but not for other sites → think <Jargon slug="dns">DNS</Jargon>.</p>,
    },
    {
      heading: 'Divide and conquer: test the middle',
      body: <p>Can&rsquo;t tell which end? Test a midpoint. Can you reach a public website? Yes → your device and local network are fine; the problem is past the building (VPN, the service). No → look local. One midpoint test skips half the chain.</p>,
    },
    {
      heading: 'Printers are networks too',
      body: <p>&ldquo;Printer offline&rdquo; is usually the chain, not the printer: it rebooted and got a new <Jargon slug="ip-address">address</Jargon> from <Jargon slug="dhcp">DHCP</Jargon>, while every Mac&rsquo;s <Jargon slug="print-queue">print queue</Jargon> still points at the old one. Ask: can ANYONE print? Did it lose power recently? Re-add the printer; ask the network admin for a reserved address.</p>,
    },
    {
      heading: 'Choosing your entry point',
      body: <ul>
        <li>Nothing works, one user → <strong>bottom-up</strong> at their desk</li>
        <li>Nothing works, many users, one area → <strong>bottom-up</strong> at shared gear</li>
        <li>One app/site fails, rest fine → <strong>top-down</strong></li>
        <li>Unclear → <strong>test the middle</strong> (public site reachable?)</li>
      </ul>,
    },
  ],
  quiz: [
    {
      prompt: 'A user can watch YouTube but cannot open the internal wiki. Which approach do you take, and what is your first check?',
      idealAnswer: 'Top-down — the chain works to the public internet, so the fault is near the service end. First check whether the VPN is connected, since internal-only tools need the tunnel; then whether the wiki is down for others.',
    },
    {
      prompt: 'Four people in one conference room lose Wi-Fi; the rest of the floor is fine. What does the pattern tell you and what do you do?',
      idealAnswer: 'Multiple users, one location → shared infrastructure, not any laptop: that room\'s access point. Verify from a working area, then restart/report the AP, and offer the room a workaround (hotspot or move) meanwhile.',
    },
    {
      prompt: 'Nobody can print to the shipping-label printer since a power outage. Walk the likely chain of cause and the fix in plain English.',
      idealAnswer: 'The outage rebooted the printer, DHCP handed it a different address, and everyone\'s print queue still points at the old one — so Macs mark it offline. Re-add the printer (or fix the queue) and ask for a reserved/static address so it survives the next outage.',
    },
    {
      prompt: 'When is bottom-up the WRONG place to start? Give an example.',
      idealAnswer: 'When the chain demonstrably works — e.g. the user is browsing the web fine but one site fails. Checking cables then wastes time; start top-down at the failing service, account, or VPN instead.',
    },
  ],
}
```

- [ ] **Step 3: Create `src/data/courses/six-step.tsx`** *(content step — complete)*

```tsx
import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const sixStep: Course = {
  id: 'six-step',
  title: 'The Six Steps',
  tagline: 'The wrapper around every ticket.',
  screens: [
    {
      heading: '1 · Identify',
      body: <p>Get the real symptom, not the user&rsquo;s diagnosis. &ldquo;The internet is down&rdquo; might mean one website is slow. Ask: what exactly did you see? When did it start? <strong>What changed?</strong> Can you show me?</p>,
    },
    {
      heading: '2 · Theorize',
      body: <p>Form the most probable cause — using Slice the Pie or Network Paths. Prefer boring theories: recent change, full disk, logged-out <Jargon slug="vpn">VPN</Jargon>, stale <Jargon slug="cache">cache</Jargon>. Exotic causes are rare.</p>,
    },
    {
      heading: '3 · Test the theory',
      body: <p>Find the cheapest test that could prove you wrong: try another account, another device, a <Jargon slug="incognito">private window</Jargon>, plugged-in vs battery. Theory fails → back to step 2 with new data. Don&rsquo;t marry your first guess.</p>,
    },
    {
      heading: '4 · Plan, then fix',
      body: <p>Before acting: could this fix lose data or interrupt work? Tell the user what you&rsquo;re doing in one plain sentence. Under deadline, a <strong>workaround now</strong> beats a root-cause fix later (see Triage).</p>,
    },
    {
      heading: '5 · Verify — fully',
      body: <p>Have the <em>user</em> confirm their actual task works — not just that a ping succeeds. Then prevent recurrence: empty the Trash on a schedule, enable updates, request the printer&rsquo;s address be reserved.</p>,
    },
    {
      heading: '6 · Document',
      body: <p>Write what the symptom was, the cause, the fix, and what you ruled out — in the ticket. Future-you (and every teammate) inherits it. An <Jargon slug="escalation">escalation</Jargon> without notes restarts the whole investigation.</p>,
    },
  ],
  quiz: [
    {
      prompt: 'A user reports "email is broken." Which step are you in and what are your first two questions?',
      idealAnswer: 'Step 1, Identify — pin down the actual symptom. Ask what exactly happens (can\'t send? can\'t receive? error text?) and when it started / what changed. Their diagnosis isn\'t the symptom.',
    },
    {
      prompt: 'Your theory is "the sync client is signed out." Name the cheapest test, and what you do if the test disproves it.',
      idealAnswer: 'Look at the Drive for desktop menu-bar icon / sign-in state — ten seconds, no risk. If it\'s signed in and syncing, the theory is dead: return to step 2 and form a new theory from what the test revealed, rather than forcing the fix anyway.',
    },
    {
      prompt: 'Why is "it pings now" not verification? What does real verification look like?',
      idealAnswer: 'The user\'s task, not a technical probe, is the definition of fixed. Real verification: the user performs their actual task (prints the labels, opens the file) and confirms it works — plus a prevention step so it doesn\'t come back.',
    },
  ],
}
```

- [ ] **Step 4: Create `src/data/courses/triage.tsx`** *(content step — complete)*

```tsx
import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const triage: Course = {
  id: 'triage',
  title: 'Triage & Prioritization',
  tagline: 'Impact × urgency, workaround first.',
  screens: [
    {
      heading: 'Two questions rank any ticket',
      body: <p><strong>Impact:</strong> how many people, how core the work? <strong>Urgency:</strong> how soon does it hurt? Whole team can&rsquo;t print invoices today &gt; one person&rsquo;s wallpaper is wrong. Rank by both, not by who shouts loudest.</p>,
    },
    {
      heading: 'The deadline override',
      body: <p>Low-impact + a hard deadline = urgent anyway. One presenter, client call in 40 minutes → that ticket jumps the queue. Ask early: <em>&ldquo;Is there a deadline attached to this?&rdquo;</em></p>,
    },
    {
      heading: 'Workaround first',
      body: <p>Under a deadline your job is to <strong>protect the task, then fix the cause</strong>. Loaner laptop, the printer one row over, present from the working app, stay plugged in. Say it explicitly: &ldquo;Let&rsquo;s get you through the 2pm first — I&rsquo;ll fix the real cause after.&rdquo;</p>,
    },
    {
      heading: 'Set expectations out loud',
      body: <p>People escalate because they feel unseen, not because things are slow. One sentence prevents it: what you found, what happens next, when they&rsquo;ll hear from you. Never let a ticket go silent.</p>,
    },
    {
      heading: 'Escalate early, escalate well',
      body: <p><Jargon slug="escalation">Escalation</Jargon> is a decision, not a defeat. Hardware faults, vendor outages, admin rights you don&rsquo;t have — recognize them fast. A good escalation carries: exact symptoms, what you ruled out, business impact, and the workaround already in place.</p>,
    },
    {
      heading: 'The trap: heroics',
      body: <p>Spending 90 minutes on a root cause while the user misses their deadline is a failure — even if you fix it. If basic troubleshooting hasn&rsquo;t landed in ~15 minutes and a deadline looms: workaround, communicate, escalate or schedule.</p>,
    },
  ],
  quiz: [
    {
      prompt: 'Two tickets arrive together: (a) a VP\'s laptop battery dies fast; (b) the shipping team\'s label printer is down and a carrier pickup is at 3pm. Which first, and why?',
      idealAnswer: 'The printer: higher impact (a whole team and a hard external deadline) beats seniority. The VP\'s battery is real but not time-critical — acknowledge it, set a time, handle the pickup first.',
    },
    {
      prompt: 'A user\'s Mac keeps shutting down and they\'re mid month-end close. You suspect hardware. What do you do in the next ten minutes?',
      idealAnswer: 'Workaround first: keep it stable (plugged in, or a loaner) so month-end continues, back up their work, then open the hardware repair. Tell them the plan and the timeline in one plain sentence.',
    },
    {
      prompt: 'Write the two-sentence update you\'d send a user whose issue needs a vendor escalation.',
      idealAnswer: 'Something like: "The problem is on the vendor\'s side — I\'ve escalated with all the details and you don\'t need to repeat anything. Meanwhile use [workaround]; I\'ll update you by [specific time]." States cause, next step, workaround, and when they\'ll hear back.',
    },
    {
      prompt: 'What makes an escalation "good"? List the four things it must carry.',
      idealAnswer: 'Exact symptoms (with any error text), what you already ruled out, the business impact/deadline, and the workaround currently in place. That lets the next level start where you stopped instead of starting over.',
    },
  ],
}
```

- [ ] **Step 5: Update `src/data/courses/index.ts`**

```ts
import type { Course } from '../types'
import { sliceThePie } from './slice-the-pie'
import { networkPaths } from './network-paths'
import { sixStep } from './six-step'
import { triage } from './triage'

export const courses: Course[] = [sliceThePie, networkPaths, sixStep, triage]

export function getCourse(id: string): Course | undefined {
  return courses.find(c => c.id === id)
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test`
Expected: all PASS (integrity test now validates 4 courses)

- [ ] **Step 7: Commit**

```bash
git add src/data/courses/
git commit -m "feat: Network Paths, Six Steps, and Triage courses"
```

---

### Task 14: Remaining 8 scenarios (network + workspace)

**Files:**
- Create: `src/data/scenarios/wifi-drops.ts`, `net-cant-reach.ts`, `printer-offline.ts`, `net-all-down.ts`, `ws-missing-email.ts`, `ws-drive-sync.ts`, `ws-calendar.ts`, `ws-browser-slow.ts` (all in `src/data/scenarios/`)
- Modify: `src/data/scenarios/index.ts`
- Test: existing `scenarios.test.ts` (add count assertion)

**Interfaces:**
- Consumes/Produces: same `Scenario` shape as Task 5; index exports grow to 12 scenarios

- [ ] **Step 1: Extend the failing test** — add to `scenarios.test.ts`:

```ts
  it('has all 12 v1 scenarios, 4 per domain', () => {
    expect(scenarios).toHaveLength(12)
    for (const d of ['mac', 'network', 'workspace'] as const) {
      expect(scenarios.filter(s => s.domain === d)).toHaveLength(4)
    }
  })
```

Run: `npm test -- scenarios` → Expected: FAIL (4 scenarios exist)

- [ ] **Step 2: Create the 8 scenario files** *(content step — complete data below; same file pattern as Task 5: one exported const per file typed `Scenario`)*

`wifi-drops.ts` — export `wifiDrops`:
```ts
{
  id: 'wifi-drops', number: 5, title: '"Wi-Fi keeps dropping in the annex"', domain: 'network',
  reporter: { name: 'Sam', dept: 'Finance', techComfort: 'medium' },
  openingMessage: "Every time I work from the annex conference room my Wi-Fi drops every few minutes. My laptop's fine at my desk. It made me look terrible on a client call.",
  urgency: null, twist: null,
  groundTruth: {
    rootCause: 'The annex access point is failing (rebooting itself intermittently). Every device in that room drops; the rest of the building is unaffected.',
    facts: [
      { revealedBy: 'Asking if it happens anywhere besides the annex', fact: 'Only the annex. Their desk and home are rock solid.' },
      { revealedBy: 'Asking whether colleagues in the annex see it too', fact: 'Yes — two coworkers joked the annex is "cursed". Everyone drops at roughly the same moments.' },
      { revealedBy: 'Asking what the Wi-Fi icon shows when it drops', fact: 'The network disappears from the list entirely for a minute, then comes back.' },
    ],
    redHerrings: ['Sam recently updated macOS and assumes the update broke their Wi-Fi'],
    resolutionPath: 'Everyone drops, one location, network vanishes entirely → the room\'s access point, not any laptop. Workaround: use another room or wired dock for important calls. Fix: power-cycle the AP; if it keeps failing, escalate to the network vendor/MSP for replacement.',
    escalation: 'If the AP fails again after power-cycle, escalate to the network vendor with the pattern (all users, that room only, AP disappearing) — do not keep tinkering with laptops.',
    rubric: {
      requiredDiagnosticSteps: [
        'Established location pattern: annex only vs everywhere',
        'Established multi-user pattern: everyone in the room, not just Sam',
        'Concluded shared infrastructure (AP), explicitly clearing Sam\'s laptop',
        'Offered a workaround for important calls',
      ],
      requiredExplanationElements: [
        'Plain-words: the box that broadcasts Wi-Fi in that room is faulty; your laptop was never the problem',
        'What happens next and where to sit meanwhile',
      ],
      jargonTraps: ['WAP', 'SSID', 'roaming', '2.4GHz/5GHz band', 'RSSI'],
    },
  },
}
```

`net-cant-reach.ts` — export `netCantReach`:
```ts
{
  id: 'net-cant-reach', number: 6, title: '"I can\'t open the finance server"', domain: 'network',
  reporter: { name: 'Elena', dept: 'Finance', techComfort: 'low' },
  openingMessage: "The finance reporting tool won't load — it just spins and says it can't connect. I have numbers due to my director by end of day. YouTube works, so my internet is fine, right?",
  urgency: 'Report due to her director by end of day',
  twist: null,
  groundTruth: {
    rootCause: 'The reporting tool is internal-only and requires VPN. The VPN client silently signed her out after last week\'s password change; it is still trying her old cached password.',
    facts: [
      { revealedBy: 'Asking whether other websites work', fact: 'Everything public works. Only the finance tool fails.' },
      { revealedBy: 'Asking about the VPN icon/menu bar', fact: '"There\'s a little shield icon that says Disconnected... should it say that?"' },
      { revealedBy: 'Asking what changed recently / password changes', fact: 'IT made her change her password last week. The VPN kept "erroring" once and she dismissed it.' },
      { revealedBy: 'Asking if colleagues can open the tool', fact: 'Her deskmate can open it fine — so the tool itself is up.' },
    ],
    redHerrings: ['She is sure the tool "crashed" and wants you to restart the server'],
    resolutionPath: 'Public internet works + one internal tool fails + colleague unaffected → her path to the internal network, i.e. the VPN. Reconnect the VPN signing in with the NEW password; verify the tool loads; show her the shield icon meaning for next time.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Split public vs internal (top-down entry: internet works, one internal tool fails)',
        'Checked VPN state and connected the recent password change to it',
        'Verified the tool loads and she can run her report before closing',
      ],
      requiredExplanationElements: [
        'Plain-words tunnel analogy: the tool lives inside the office network; the secure tunnel to it was signed out',
        'Deadline acknowledged: fastest path chosen, report protected',
      ],
      jargonTraps: ['VPN tunnel', 'DNS', 'intranet', 'authentication', 'credentials'],
    },
  },
}
```

`printer-offline.ts` — export `printerOffline`:
```ts
{
  id: 'printer-offline', number: 7, title: '"The label printer says offline AGAIN"', domain: 'network',
  reporter: { name: 'Nina', dept: 'Operations', techComfort: 'medium' },
  openingMessage: "The shipping label printer shows 'offline' on everyone's Mac. The carrier pickup is at 3pm and I have 40 packages. The printer's screen looks totally normal!",
  urgency: 'Carrier pickup at 3pm — 40 packages need labels',
  twist: null,
  groundTruth: {
    rootCause: 'A weekend power blip rebooted the printer; DHCP gave it a new IP address. Every Mac\'s print queue still points to the old address, so all queues show offline while the printer itself is healthy.',
    facts: [
      { revealedBy: 'Asking if anyone can print or just her', fact: 'Nobody in Ops can print to it. All Macs say offline.' },
      { revealedBy: 'Asking whether the printer lost power recently', fact: '"There was that power blip Saturday — the microwave tripped something."' },
      { revealedBy: 'Asking what the printer\'s own screen/network menu shows', fact: 'Printer says connected, and its network menu shows an address ending in .87 — the queue on the Macs shows .52.' },
      { revealedBy: 'Asking if there is another printer nearby', fact: 'There is a second printer one row over that works.' },
    ],
    redHerrings: ['Nina wants to factory-reset the printer because "it worked after we reset it last year"'],
    resolutionPath: 'Deadline first: route labels to the working printer one row over NOW. Then fix: remove and re-add the label printer on the Macs (rebuilding the queue at the new address). Prevent: ask the network admin to reserve the printer\'s address so reboots stop breaking it.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Established everyone-affected (shared cause, not one Mac)',
        'Connected the power blip to the address change (asked what changed)',
        'Provided the 3pm workaround before the real fix',
        'Included prevention: address reservation request',
      ],
      requiredExplanationElements: [
        'Plain-words: the printer moved to a new address after the power blip; the computers were still knocking on the old door',
        'Clear now-vs-later: labels print now on the neighbor printer; the real fix follows',
      ],
      jargonTraps: ['DHCP lease', 'static IP', 'print spooler', 'CUPS', 'queue'],
    },
  },
}
```

`net-all-down.ts` — export `netAllDown`:
```ts
{
  id: 'net-all-down', number: 8, title: '"EVERYTHING is down for me"', domain: 'network',
  reporter: { name: 'Ravi', dept: 'Engineering', techComfort: 'high' },
  openingMessage: "My whole connection is dead at my desk — wired. Drops for 30 seconds, comes back for two minutes, dies again. I already swapped the Ethernet cable, I'm not a noob. Wi-Fi is banned for my test rig.",
  urgency: null,
  twist: 'Basic troubleshooting (his own cable swap) already failed — the fault is the wall jack/switch port; the win is isolating it and escalating with a workaround.',
  groundTruth: {
    rootCause: 'The switch port feeding his wall jack is failing (link flapping). His laptop, dock, and both cables are fine; the same setup works perfectly at the next desk.',
    facts: [
      { revealedBy: 'Asking whether neighbors are affected', fact: 'Just him. His neighbor two feet away is rock solid.' },
      { revealedBy: 'Asking what he has already tried', fact: 'Swapped Ethernet cables (twice), rebooted, reinstalled the dock driver. No change.' },
      { revealedBy: 'Asking him to plug the SAME laptop+dock+cable into the neighbor\'s wall jack', fact: 'Totally stable at the neighbor\'s jack. Flaps only on his own jack.' },
      { revealedBy: 'Asking what the link light does when it drops', fact: 'The port light blinks out entirely, then renegotiates — on his jack only.' },
    ],
    redHerrings: ['He suspects the latest macOS update broke his dock\'s driver', 'He wants a new dock ordered'],
    resolutionPath: 'One user + cable already swapped → move the split upstream: same equipment on another jack works, so the fault is his jack/port path, not any of his gear. Workaround: work from the neighboring jack (long cable) or approved wired alternative. Escalate to network/facilities to test-and-replace the jack or move him to a different switch port — with the isolation evidence written up.',
    escalation: 'Wall jack / switch port replacement is not an end-user-support fix. The deliverable is the isolation (equipment cleared, jack implicated) plus a workaround and a precise escalation.',
    rubric: {
      requiredDiagnosticSteps: [
        'Respected work already done (did not re-run his cable swap)',
        'Ran the discriminating test: same rig on a different jack',
        'Cleared his equipment explicitly and implicated the jack/port',
        'Escalated with evidence and left him a working workaround',
      ],
      requiredExplanationElements: [
        'Tech-savvy user: crisper language is fine, but the summary must still be clean cause-and-effect',
        'Escalation note quality: symptoms, ruled-out list, impact, workaround in place',
      ],
      jargonTraps: ['link flapping', 'auto-negotiation', 'duplex mismatch', 'patch panel'],
    },
  },
}
```

`ws-missing-email.ts` — export `wsMissingEmail`:
```ts
{
  id: 'ws-missing-email', number: 9, title: '"My client\'s email never arrived"', domain: 'workspace',
  reporter: { name: 'Priya', dept: 'Legal', techComfort: 'medium' },
  openingMessage: "A client swears they sent me the signed contract this morning — twice. It's not in my inbox, not in spam, nowhere. They're getting annoyed and honestly so am I. Signing deadline is tomorrow 10am.",
  urgency: 'Contract signing deadline tomorrow 10am',
  twist: 'The message is not findable from the user side at all — resolving this requires the Google Admin console (you have admin rights in this role).',
  groundTruth: {
    rootCause: 'The client\'s email has a zip attachment, and a company-wide compliance rule sent it to the ADMIN quarantine in Google Workspace. Admin-quarantined mail never reaches the user\'s mailbox — not even their Spam folder.',
    facts: [
      { revealedBy: 'Asking whether she checked Spam and searched All Mail', fact: 'Yes — searched everywhere, including the client\'s address. Zero results today.' },
      { revealedBy: 'Asking if other emails from this client arrive', fact: 'Plain emails from them arrived fine last week. Today\'s had "the contract attached as a zip file".' },
      { revealedBy: 'Checking Email Log Search / quarantine in the Admin console (trainee action)', fact: 'Both messages show: received by Google, action = quarantined by the attachment-compliance rule.' },
      { revealedBy: 'Asking what kind of attachment it was', fact: 'A password-protected zip — their firm\'s standard practice for contracts.' },
    ],
    redHerrings: ['Priya is convinced the client typed her address wrong', 'She wants IT to "restart her Gmail"'],
    resolutionPath: 'Nothing user-side + arrives-normally-except-this-one → check the admin layer. In the Admin console, find both messages in quarantine, release them, and allowlist the sender (or adjust the rule for password-protected zips per policy). Verify Priya sees the contract, well before the 10am deadline. Explain the invisible company filter simply.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Exhausted user-visible locations before jumping to admin tools',
        'Spotted the discriminator: only the attachment email failed',
        'Used admin quarantine / Email Log Search to locate and release the messages',
        'Prevented recurrence (allowlist or rule adjustment) with deadline in mind',
      ],
      requiredExplanationElements: [
        'Plain-words: a company safety filter held the message before it ever reached your mailbox — nothing you or the client did wrong',
        'Confirmed the deadline is safe and what to tell the client',
      ],
      jargonTraps: ['quarantine', 'MX record', 'content compliance rule', 'allowlist', 'SPF/DKIM'],
    },
  },
}
```

`ws-drive-sync.ts` — export `wsDriveSync`:
```ts
{
  id: 'ws-drive-sync', number: 10, title: '"My edits disappeared from the shared sheet"', domain: 'workspace',
  reporter: { name: 'Tom', dept: 'Marketing', techComfort: 'low' },
  openingMessage: "I spent two hours updating the campaign budget sheet yesterday and my teammate says she's looking at it and NONE of my numbers are there. Did Google delete my work??",
  urgency: null, twist: null,
  groundTruth: {
    rootCause: 'Tom downloaded the Google Sheet as an Excel file last week ("to work on the plane") and has been editing the local copy in Excel ever since. The shared Sheet in Drive was never touched; his work is safe in the local file.',
    facts: [
      { revealedBy: 'Asking HOW he opens the sheet (icon, app, where)', fact: '"I open it from my Downloads folder... it opens in Excel. Green icon? No, mine\'s the Excel one."' },
      { revealedBy: 'Asking when he last opened it from Drive in the browser', fact: 'Last week, before his flight — he downloaded it "as a backup" and kept using that.' },
      { revealedBy: 'Asking whether his file shows his numbers', fact: 'Yes! His Excel file has all his work. The online one doesn\'t.' },
    ],
    redHerrings: ['"Google deleted my work" / he wants to report a Google outage', 'His teammate suspects someone reverted the version history'],
    resolutionPath: 'His work isn\'t lost — it lives in a divorced local copy. Import/paste the local edits back into the shared Sheet (File > Import in Sheets), verify the teammate sees them, then show the difference between the shared living document and a downloaded copy. Point out version history as the safety net that makes local "backup copies" unnecessary.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Asked the workflow question (how/where he opens it) instead of assuming a sync failure',
        'Located the fork: downloaded copy vs shared Sheet',
        'Reunited the data and verified the teammate sees it',
        'Taught the shared-doc vs downloaded-copy distinction without condescension',
      ],
      requiredExplanationElements: [
        'Reassurance first: nothing was deleted, the work is safe',
        'Plain-words fork analogy: he\'s been writing in a photocopy while everyone reads the original',
      ],
      jargonTraps: ['sync client', 'version history', 'file format', 'xlsx', 'cloud'],
    },
  },
}
```

`ws-calendar.ts` — export `wsCalendar`:
```ts
{
  id: 'ws-calendar', number: 11, title: '"Half the invitees showed up at the wrong time"', domain: 'workspace',
  reporter: { name: 'Grace', dept: 'Executive Assistant', techComfort: 'medium' },
  openingMessage: "I moved the board prep meeting from 3pm to 1pm two days ago. Today three external attendees joined at 3pm — they never saw the change. Internally everyone had it right. This CANNOT happen for the actual board meeting Friday.",
  urgency: 'The actual board meeting is Friday — the same mistake there is unacceptable',
  twist: null,
  groundTruth: {
    rootCause: 'When Grace changed the time, Google Calendar asked "Send updated invitations to guests?" and she clicked "Don\'t send" (avoiding "spamming people"). Internal calendars updated silently; external attendees\' calendars kept the old time because no update email went out.',
    facts: [
      { revealedBy: 'Asking exactly what she clicked when saving the change', fact: '"It asked about emailing everyone and I said don\'t send — I didn\'t want to spam the executives."' },
      { revealedBy: 'Asking whether the affected attendees are internal or external', fact: 'All three who missed it are external (board members on their own email systems). Internal folks were fine.' },
      { revealedBy: 'Asking what the externals\' invites show now', fact: 'One forwarded a screenshot: their calendar still shows 3pm — the original invitation.' },
    ],
    redHerrings: ['Grace suspects "Google and Outlook don\'t sync" and wants to switch the board to Outlook invites'],
    resolutionPath: 'External guests only learn of changes via the update email — clicking "Don\'t send" froze their copies at 3pm. Fix for Friday: re-send updates for the current event (Send now), have externals confirm the right time landed, and set the rule: any change involving external guests → always Send. Internal-only silent updates are fine.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Asked what she clicked at save time (the what-changed question)',
        'Spotted the internal-vs-external discriminator and explained why they diverged',
        'Made Friday safe: resent updates and got confirmation from externals',
        'Left her a clear rule for future changes',
      ],
      requiredExplanationElements: [
        'Plain-words: outside guests only get changes if the update email is sent; skipping it left their calendars frozen at the old time',
        'No blame — her spam instinct was reasonable; give the rule that reconciles it',
      ],
      jargonTraps: ['ICS', 'CalDAV', 'propagation', 'federation'],
    },
  },
}
```

`ws-browser-slow.ts` — export `wsBrowserSlow`:
```ts
{
  id: 'ws-browser-slow', number: 12, title: '"Chrome has become unusable"', domain: 'workspace',
  reporter: { name: 'Leo', dept: 'Customer Success', techComfort: 'low' },
  openingMessage: "Chrome takes forever to load anything, and shopping sites keep opening weird coupon popups. Started maybe a week ago. The rest of my Mac feels normal. I live in Chrome all day — help.",
  urgency: null, twist: null,
  groundTruth: {
    rootCause: 'A "coupon finder" extension Leo installed ~a week ago injects scripts into every page: it slows all loads and spawns the popups. Incognito (extensions off) is fast and clean.',
    facts: [
      { revealedBy: 'Asking if the slowness is Chrome-only or Mac-wide', fact: 'Only Chrome. Slack, Mail, everything else is snappy.' },
      { revealedBy: 'Asking what changed / what was installed about a week ago', fact: '"I added this coupon thing my sister recommended... about a week ago actually."' },
      { revealedBy: 'Asking him to try the same pages in an Incognito window', fact: 'Incognito is fast and popup-free. "Whoa. Why is THIS one fine?"' },
      { revealedBy: 'Asking him to open chrome://extensions', fact: 'The coupon extension is there, enabled, with access to "all sites".' },
    ],
    redHerrings: ['Leo assumes he "has a virus" and wants a full antivirus scan', 'He also blames a recent Chrome update'],
    resolutionPath: 'One app (Chrome) + timing matches an install + clean in incognito → the extension. Remove it, verify normal browsing in a regular window, and give a one-line rule for future add-ons (fewer, known publishers). Optional: clear cached data from the affected week.',
    escalation: null,
    rubric: {
      requiredDiagnosticSteps: [
        'Scoped Chrome-only vs system-wide',
        'Asked what changed and matched the timeline to the install',
        'Used incognito as the isolation test and explained what it proved',
        'Removed the extension and verified in a normal window',
      ],
      requiredExplanationElements: [
        'Plain-words: the add-on rides along inside every page, slowing them and injecting popups; removing it takes the passenger out',
        'De-escalated the virus fear honestly (it was adware-ish behavior, now gone, no scan drama)',
      ],
      jargonTraps: ['extension injection', 'adware', 'cache', 'user profile', 'malware scan'],
    },
  },
}
```

- [ ] **Step 3: Update `src/data/scenarios/index.ts`** — import all 8 new consts and extend the array in ticket-number order (macSlow … wsBrowserSlow).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: all PASS (integrity + count tests cover the new data)

- [ ] **Step 5: Commit**

```bash
git add src/data/scenarios/
git commit -m "feat: network and workspace scenarios (8) — full v1 set of 12"
```

---

### Task 15: Dashboard + Scorecard pages

**Files:**
- Modify: `src/pages/Dashboard.tsx`, `src/pages/Scorecard.tsx` (replace stubs)
- Test: `src/pages/Dashboard.test.tsx`, `src/pages/Scorecard.test.tsx`

**Interfaces:**
- Consumes: `scenarios`, `courses`, storage (`listScenarioResults`, `getQuizResult`, `getLastScenario`, `getApiKey`, `exportAll`, `importAll`), `weakAreas` from rollup
- Produces:
  - Dashboard: "Continue where you left off" card linking to `/scenario/<lastScenario>` (hidden if none); progress tiles "Scenarios: N / 12 done", "Courses: N / 4 done", "API key: ✓ set" or "✗ missing" (linking to Settings); "Weak areas" card listing the 3 lowest `weakAreas` labels with avgPoints (hidden if no results)
  - Scorecard: table of all attempted scenarios (title, accuracy, clarity, priority grades) and quiz results per course; "Export progress" button downloading `it-refresh-progress.json` via a Blob URL; "Import progress" textarea labeled "Paste backup JSON" + "Import" button calling `importAll` (error message shown on throw)

- [ ] **Step 1: Write the failing tests**

`src/pages/Dashboard.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from './Dashboard'
import * as storage from '../lib/storage'

beforeEach(() => localStorage.clear())

const setup = () => render(<MemoryRouter><Dashboard /></MemoryRouter>)

const result = {
  scenarioId: 'mac-slow',
  gradeReport: {
    accuracy: { grade: 'A' as const, justification: '' }, clarity: { grade: 'C' as const, justification: '' },
    priority: null, jargonFlags: [], modelAnswer: '', overallFeedback: '',
  },
  transcript: [], completedAt: '2026-08-08T12:00:00Z',
}

describe('Dashboard', () => {
  it('shows progress tiles and missing-key state', () => {
    setup()
    expect(screen.getByText(/0 \/ 12/)).toBeInTheDocument()
    expect(screen.getByText(/0 \/ 4/)).toBeInTheDocument()
    expect(screen.getByText(/missing/)).toBeInTheDocument()
  })

  it('shows resume link and weak areas when data exists', () => {
    storage.setLastScenario('mac-slow')
    storage.saveScenarioResult(result)
    setup()
    expect(screen.getByRole('link', { name: /Resume/ })).toHaveAttribute('href', '/scenario/mac-slow')
    expect(screen.getByText('Weak areas')).toBeInTheDocument()
    expect(screen.getByText(/Clarity/)).toBeInTheDocument()
  })
})
```

`src/pages/Scorecard.test.tsx`:
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Scorecard from './Scorecard'
import * as storage from '../lib/storage'

beforeEach(() => localStorage.clear())

const setup = () => render(<MemoryRouter><Scorecard /></MemoryRouter>)

describe('Scorecard', () => {
  it('lists attempted scenarios with grades', () => {
    storage.saveScenarioResult({
      scenarioId: 'mac-slow',
      gradeReport: {
        accuracy: { grade: 'A-', justification: '' }, clarity: { grade: 'B+', justification: '' },
        priority: { grade: 'A', justification: '' }, jargonFlags: [], modelAnswer: '', overallFeedback: '',
      },
      transcript: [], completedAt: '2026-08-08T12:00:00Z',
    })
    setup()
    expect(screen.getByText(/My Mac is SO slow today/)).toBeInTheDocument()
    expect(screen.getByText('A-')).toBeInTheDocument()
  })

  it('imports a pasted backup', async () => {
    storage.setNotes('mac-slow', 'hello')
    const backup = storage.exportAll()
    localStorage.clear()
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByLabelText('Paste backup JSON'))
    await user.paste(backup)
    await user.click(screen.getByRole('button', { name: 'Import' }))
    expect(storage.getNotes('mac-slow')).toBe('hello')
  })

  it('shows an error for invalid backup JSON', async () => {
    const user = userEvent.setup()
    setup()
    await user.type(screen.getByLabelText('Paste backup JSON'), 'garbage')
    await user.click(screen.getByRole('button', { name: 'Import' }))
    expect(screen.getByText(/Not valid JSON/)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- Dashboard Scorecard`
Expected: FAIL — stubs

- [ ] **Step 3: Implement**

`src/pages/Dashboard.tsx`:
```tsx
import { Link } from 'react-router-dom'
import { scenarios, getScenario } from '../data/scenarios'
import { courses } from '../data/courses'
import * as storage from '../lib/storage'
import { weakAreas } from '../lib/rollup'

export default function Dashboard() {
  const results = storage.listScenarioResults()
  const quizzesDone = courses.filter(c => storage.getQuizResult(c.id)).length
  const last = storage.getLastScenario()
  const lastScenario = last ? getScenario(last) : undefined
  const weak = weakAreas(results, scenarios).slice(0, 3)
  return (
    <div>
      <h2>Dashboard</h2>
      {lastScenario && (
        <div className="card">
          <strong>Continue where you left off</strong>
          <div className="dim">#{String(lastScenario.number).padStart(3, '0')} {lastScenario.title}</div>
          <Link className="btn btn-primary" to={`/scenario/${lastScenario.id}`}>Resume →</Link>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10 }}>
        <div className="card" style={{ flex: 1 }}>🎫 Scenarios<br /><strong>{results.length} / {scenarios.length} done</strong></div>
        <div className="card" style={{ flex: 1 }}>📚 Courses<br /><strong>{quizzesDone} / {courses.length} done</strong></div>
        <div className="card" style={{ flex: 1 }}>🔑 API key<br />
          {storage.getApiKey()
            ? <span className="chip chip-ok">✓ set</span>
            : <Link to="/settings"><span className="chip chip-urgent">✗ missing</span></Link>}
        </div>
      </div>
      {weak.length > 0 && (
        <div className="card">
          <strong>Weak areas</strong>
          <ul>{weak.map(w => <li key={w.label}>{w.label} — {w.avgPoints.toFixed(1)} pts</li>)}</ul>
        </div>
      )}
    </div>
  )
}
```

`src/pages/Scorecard.tsx`:
```tsx
import { useState } from 'react'
import { scenarios } from '../data/scenarios'
import { courses } from '../data/courses'
import * as storage from '../lib/storage'

export default function Scorecard() {
  const [backup, setBackup] = useState('')
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const results = storage.listScenarioResults()

  function download() {
    const blob = new Blob([storage.exportAll()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'it-refresh-progress.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div>
      <h2>Scorecard</h2>
      {results.length === 0 && <p className="dim">No graded scenarios yet.</p>}
      {results.map(r => {
        const s = scenarios.find(x => x.id === r.scenarioId)
        const g = r.gradeReport
        return (
          <div className="card" key={r.scenarioId}>
            <strong>{s?.title ?? r.scenarioId}</strong>
            <span className="chip">Accuracy <strong>{g.accuracy.grade}</strong></span>
            <span className="chip">Clarity <strong>{g.clarity.grade}</strong></span>
            {g.priority && <span className="chip">Priority <strong>{g.priority.grade}</strong></span>}
          </div>
        )
      })}
      <h3>Course quizzes</h3>
      {courses.map(c => {
        const q = storage.getQuizResult(c.id)
        return (
          <div className="card" key={c.id}>
            <strong>{c.title}</strong>{' '}
            {q
              ? q.grades.map((g, i) => <span className="chip chip-ok" key={i}>{g.report.accuracy.grade}/{g.report.clarity.grade}</span>)
              : <span className="chip">not taken</span>}
          </div>
        )
      })}
      <h3>Backup</h3>
      <div className="card">
        <button className="btn" onClick={download}>Export progress</button>
      </div>
      <div className="card">
        <label htmlFor="backup">Paste backup JSON</label>
        <textarea id="backup" rows={4} value={backup} onChange={e => setBackup(e.target.value)} />
        <p>
          <button className="btn" onClick={() => {
            try { storage.importAll(backup); setImportMsg('Imported ✓') }
            catch (err) { setImportMsg((err as Error).message) }
          }}>Import</button>
          {importMsg && <span className="chip">{importMsg}</span>}
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: all PASS

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: dashboard with weak areas and scorecard with export/import"
```

---

### Task 16: GitHub Pages deploy

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`

*(Config task — no unit tests. Verification is the local build + the live site.)*

- [ ] **Step 1: Full local verification**

```bash
npm test          # everything green
npm run build     # tsc + vite build must succeed
npm run preview   # open the printed URL — click through Dashboard, a scenario (with key), a course, glossary
```
Expected: build succeeds; app fully works from the production bundle. **Do not proceed with failures.**

- [ ] **Step 2: Create `.github/workflows/deploy.yml`**

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 3: Create `README.md`** — what the app is, `npm install && npm run dev`, "paste your Anthropic API key in Settings (stored only in your browser)", link to the live site.

- [ ] **Step 4: Create the GitHub repo and push** *(requires user's GitHub account — confirm repo name `it-refresh` with the user before creating)*

```bash
gh repo create it-refresh --public --source=. --push
```
Then in the repo: Settings → Pages → Source: **GitHub Actions** (or `gh api repos/{owner}/it-refresh/pages -X POST -f build_type=workflow`).

- [ ] **Step 5: Verify the deployment**

Watch the Actions run (`gh run watch`); open `https://<user>.github.io/it-refresh/`; confirm the app loads, add the API key, run one scenario end-to-end on the live site.

- [ ] **Step 6: Commit any README tweaks and finish**

```bash
git add -A && git commit -m "chore: GitHub Pages deploy workflow and README"
git push
```

---

## Self-Review (completed at plan-writing time)

1. **Spec coverage:** scenario engine w/ hidden ground truth + jargon-pushback (T5/6/8, 14) ✓ · grading on accuracy/clarity/priority w/ model answer (T6/7/8) ✓ · 12 scenarios incl. basic-steps-fail escalations (mac-shutdowns, net-all-down) ✓ · 4 theory courses + LLM-graded quizzes (T12/13) ✓ · jargon hover → glossary → external links (T11) ✓ · localStorage + export/import (T2, T15) ✓ · KeyGate/no-key path, API-error retry w/ preserved input, malformed-grading re-ask (T4/8/12) ✓ · helpdesk-console theme (T1) ✓ · hash routing, Vite base, Pages deploy (T1/16) ✓ · macOS Sequoia references in scenario facts (Storage pane, Battery pane) ✓ · deferred per spec: interface recreations, Rippling/Jira scenarios, queue triage — out of scope ✓
2. **Placeholder scan:** no TBDs; all content tasks carry complete data; the only "repeat the pattern" reference (Task 14 file pattern) includes the full per-file data inline ✓
3. **Type consistency:** `Grade`/`AxisGrade`/`GradeReport`/`QuizGradeReport`/`StoredScenarioResult` defined once in Task 2 and imported everywhere; `chat()` signature consistent across T3/8/12; storage function names consistent across T2/4/8/10/12/15 ✓
