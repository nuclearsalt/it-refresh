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
