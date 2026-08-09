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

  it('still shows the grade report and a non-blocking notice when the save fails', async () => {
    vi.mocked(chat).mockResolvedValueOnce(gradeJson)
    const saveSpy = vi.spyOn(storage, 'saveScenarioResult').mockReturnValueOnce(false)
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button', { name: 'Commit to resolution' }))
    await user.type(screen.getByLabelText('Your diagnosis and explanation to the user'),
      'One webpage was hogging your computer. Closing Chrome frees it up — your slides are safe.')
    await user.click(screen.getByRole('button', { name: 'Submit for grading' }))
    expect(await screen.findByText('nailed it')).toBeInTheDocument()
    expect(screen.getByText(/couldn.t be saved/)).toBeInTheDocument()
    saveSpy.mockRestore()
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

  it('disables Commit to resolution while a send is in flight', async () => {
    vi.mocked(chat).mockReturnValueOnce(new Promise(() => {}))
    const user = userEvent.setup()
    setup()
    await user.type(screen.getByLabelText('Your message'), 'Is it slow everywhere?')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByRole('button', { name: 'Commit to resolution' })).toBeDisabled()
  })

  it('disables Back to chat while a grade is in flight', async () => {
    vi.mocked(chat).mockReturnValueOnce(new Promise(() => {}))
    const user = userEvent.setup()
    setup()
    await user.click(screen.getByRole('button', { name: 'Commit to resolution' }))
    await user.type(screen.getByLabelText('Your diagnosis and explanation to the user'), 'Chrome tab was the hog.')
    await user.click(screen.getByRole('button', { name: 'Submit for grading' }))
    expect(screen.getByRole('button', { name: 'Back to chat' })).toBeDisabled()
  })
})
