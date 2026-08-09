import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getApiKey } from '../lib/storage'

export default function KeyGate({ children }: { children: ReactNode }) {
  if (getApiKey()) return <>{children}</>
  return (
    <div className="card">
      <p>Add your API key in Settings to use this.</p>
      <p className="dim">Theory courses and the glossary work without one.</p>
      <Link className="btn btn-primary" to="/settings">Open Settings</Link>
    </div>
  )
}
