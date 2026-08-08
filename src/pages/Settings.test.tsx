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
