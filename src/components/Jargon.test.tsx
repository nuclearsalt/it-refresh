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

  it('keeps tooltip visible when focused and then hovered', async () => {
    const user = userEvent.setup()
    wrap(<Jargon slug="dns">DNS</Jargon>)
    const link = screen.getByRole('link')
    await user.tab()
    expect(link).toHaveFocus()
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.hover(screen.getByText('DNS'))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.unhover(screen.getByText('DNS'))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
  })

  it('associates tooltip with link via aria-describedby', async () => {
    const user = userEvent.setup()
    wrap(<Jargon slug="dns">DNS</Jargon>)
    const link = screen.getByRole('link')
    await user.hover(screen.getByText('DNS'))
    const tooltip = screen.getByRole('tooltip')
    const tooltipId = tooltip.getAttribute('id')
    expect(tooltipId).toBe('jargon-tip-dns')
    expect(link).toHaveAttribute('aria-describedby', 'jargon-tip-dns')
  })
})
