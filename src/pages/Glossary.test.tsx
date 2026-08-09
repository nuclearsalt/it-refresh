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
