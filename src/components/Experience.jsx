import { Link } from 'react-router-dom'
import { experience } from '../data/site.js'

export default function Experience() {
  return (
    <section className="jobs">
      <h2>Where I’ve worked</h2>
      <ul>
        {experience.map((e) => (
          <li key={e.company}>
            <h3>{e.company}</h3>
            <p className="job-role">{e.position}</p>
            <p className="job-text">{e.summary} <Link to={`/projects/${e.project}`}>See the project</Link></p>
          </li>
        ))}
      </ul>
    </section>
  )
}
