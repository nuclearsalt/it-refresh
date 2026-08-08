import { useState } from 'react'
import { Link } from 'react-router-dom'
import { glossary } from '../data/glossary'

export default function Glossary() {
  const [q, setQ] = useState('')
  const visible = glossary.filter(g => g.term.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <h2>Glossary</h2>
      <label htmlFor="gsearch">Search terms</label>
      <input id="gsearch" value={q} onChange={e => setQ(e.target.value)} placeholder="dns, cache, quarantine…" />
      {visible.map(g => (
        <div className="card" key={g.slug}>
          <Link to={`/glossary/${g.slug}`}><strong>{g.term}</strong></Link>
          <div className="dim">{g.levelOne}</div>
        </div>
      ))}
    </div>
  )
}
