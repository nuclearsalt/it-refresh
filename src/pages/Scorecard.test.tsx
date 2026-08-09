import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach, vi } from 'vitest'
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

  it('defers URL revoke to avoid truncating download in Safari/Firefox', () => {
    vi.useFakeTimers()
    const mockCreateObjectURL = vi.fn(() => 'blob:fake')
    const mockRevokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { createObjectURL: mockCreateObjectURL, revokeObjectURL: mockRevokeObjectURL })
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click')

    setup()
    const exportBtn = screen.getByRole('button', { name: 'Export progress' })

    // Simulate click by calling click handler directly
    exportBtn.click()

    // Assert createObjectURL was called
    expect(mockCreateObjectURL).toHaveBeenCalled()

    // Assert revokeObjectURL was NOT called synchronously after click
    expect(mockRevokeObjectURL).not.toHaveBeenCalled()

    // Run all pending timers
    vi.runAllTimers()

    // Assert revokeObjectURL was called with the blob URL
    expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:fake')

    clickSpy.mockRestore()
    vi.useRealTimers()
  })
})
