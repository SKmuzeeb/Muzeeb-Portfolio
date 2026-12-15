import { Link } from 'react-router-dom'
import { education, experience } from '../data/site.js'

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
      <h2 className="school-title">Where I studied</h2>
      <ul className="schools">
        {education.map((e) => (
          <li key={e.school} className="school">
            {e.logo ? <img src={e.logo} alt={e.alt} width="160" height="160" /> : <span className="school-mark" aria-hidden="true">{e.initials}</span>}
            <div>
              <h3>{e.school}</h3>
              <p className="job-role">{e.degree}</p>
              <p className="job-text">{e.place}.</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
