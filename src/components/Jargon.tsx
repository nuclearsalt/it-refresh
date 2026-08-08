import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getEntry } from '../data/glossary'

export default function Jargon({ slug, children }: { slug: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const entry = getEntry(slug)
  if (!entry) return <>{children}</>
  return (
    <span className="jargon" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Link to={`/glossary/${slug}`} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
        {children}
      </Link>
      {open && <span role="tooltip" className="jargon-tip">{entry.levelOne} <em className="dim">Click for more.</em></span>}
    </span>
  )
}
