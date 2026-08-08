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
    expect(link).toHaveAttribute('href', '/scenario/mac-slow')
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
