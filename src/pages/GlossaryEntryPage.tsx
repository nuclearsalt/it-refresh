import { useParams, Link } from 'react-router-dom'
import { getEntry } from '../data/glossary'

export default function GlossaryEntryPage() {
  const { slug } = useParams()
  const entry = getEntry(slug ?? '')
  if (!entry) return <h2>Term not found</h2>
  return (
    <div>
      <h2>{entry.term}</h2>
      <div className="card"><strong>In one line:</strong> {entry.levelOne}</div>
      <div className="card">{entry.full}</div>
      <div className="card">
        <strong>Go deeper</strong>
        <ul>{entry.links.map(l => (
          <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></li>
        ))}</ul>
      </div>
      <Link className="btn" to="/glossary">← All terms</Link>
    </div>
  )
}
