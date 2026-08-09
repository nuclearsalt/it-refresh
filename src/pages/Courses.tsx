import { Link } from 'react-router-dom'
import { courses } from '../data/courses'
import { getQuizResult } from '../lib/storage'

export default function Courses() {
  return (
    <div>
      <h2>Courses</h2>
      {courses.map(c => (
        <div className="card" key={c.id}>
          <Link to={`/course/${c.id}`}><strong>{c.title}</strong></Link>
          {getQuizResult(c.id) && <span className="chip chip-ok">Quiz done</span>}
          <div className="dim">{c.tagline}</div>
        </div>
      ))}
    </div>
  )
}
