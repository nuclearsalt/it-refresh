import { NavLink, Outlet } from 'react-router-dom'

const links = [
  ['/', 'Dashboard'], ['/scenarios', 'Scenarios'], ['/courses', 'Courses'],
  ['/glossary', 'Glossary'], ['/scorecard', 'Scorecard'], ['/settings', 'Settings'],
] as const

export default function Layout() {
  return (
    <div className="app">
      <nav className="sidebar">
        <div className="logo">🛠 IT Refresh</div>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
        ))}
      </nav>
      <main className="content"><Outlet /></main>
    </div>
  )
}
