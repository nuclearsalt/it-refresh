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
