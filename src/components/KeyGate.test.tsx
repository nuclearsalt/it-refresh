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
