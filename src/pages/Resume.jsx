import Nav from '../components/Nav.jsx'
import { experience, profile } from '../data/site.js'
import { projects } from '../data/projects.js'
import { useTitle } from '../hooks.js'

/** A4-friendly resume. The print stylesheet drops everything but the sheet. */
export default function Resume() {
  useTitle('Resume')
  return (
    <main id="main" className="resume">
      <Nav />
      <article>
        <header>
          <h1>{profile.name}</h1>
          <p className="lead">{profile.role}</p>
          <p className="resume-links">
            {profile.email && <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a>}
            <a className="link" href={profile.linkedin}>LinkedIn</a>
            <a className="link" href={profile.github}>github.com/SKmuzeeb</a>
          </p>
          <button type="button" className="btn" onClick={() => window.print()}>Print or save as PDF</button>
        </header>
        <section>
          <h2>Experience</h2>
          {experience.map((e) => <div key={e.company}><h3>{e.company}, {e.position.toLowerCase()}</h3><p>{e.summary}</p></div>)}
        </section>
        {[['My products', true], ['For employers and clients', false]].map(([title, own]) => (
          <section key={title}>
            <h2>{title}</h2>
            {projects.filter((p) => Boolean(p.own) === own && p.slug !== 'hire-target').map((p) => (
              <div key={p.slug}>
                <h3>{p.name}</h3>
                <p>{p.line}</p>
                <ul>{p.parts.map((part) => <li key={part.slug}><strong>{part.name}.</strong> {part.line}</li>)}</ul>
                <p>{p.stack.map(([n]) => n).join(', ')}.</p>
              </div>
            ))}
          </section>
        ))}
      </article>
    </main>
  )
}
