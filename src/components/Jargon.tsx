import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getEntry } from '../data/glossary'

export default function Jargon({ slug, children }: { slug: string; children: ReactNode }) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const open = hovered || focused
  const entry = getEntry(slug)
  if (!entry) return <>{children}</>
  return (
    <span className="jargon" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <Link to={`/glossary/${slug}`} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} aria-describedby={open ? `jargon-tip-${slug}` : undefined}>
        {children}
      </Link>
      {open && <span id={`jargon-tip-${slug}`} role="tooltip" className="jargon-tip">{entry.levelOne} <em className="dim">Click for more.</em></span>}
    </span>
  )
}
