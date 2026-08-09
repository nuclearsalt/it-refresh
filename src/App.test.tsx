import { render, screen } from '@testing-library/react'
import App from './App'

describe('App shell', () => {
  it('renders sidebar navigation links', () => {
    render(<App />)
    for (const label of ['Dashboard', 'Scenarios', 'Courses', 'Glossary', 'Scorecard', 'Settings']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    }
  })

  it('renders the Dashboard page at the root route', () => {
    window.location.hash = '#/'
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })
})
