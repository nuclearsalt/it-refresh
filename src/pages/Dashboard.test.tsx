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
