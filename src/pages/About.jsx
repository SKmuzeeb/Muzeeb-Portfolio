import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Art from '../components/Art.jsx'
import Experience from '../components/Experience.jsx'
import { useTitle } from '../hooks.js'

export default function About() {
  useTitle('About')
  return (
    <main id="main">
      <header className="opener opener-about theme-lilac">
        <Nav />
        <div className="opener-copy">
          <h1>I like knowing how the whole thing works.</h1>
          <p className="lead">
            I’m Mohammad Muzeeb Shaik, a full stack developer with four years of experience. I work from the
            interface down to the database, and I run the products I build.
          </p>
          <div className="actions">
            <Link className="btn" to="/resume">Open my resume</Link>
            <Link className="link" to="/#work">See the projects</Link>
          </div>
        </div>
        <Art slug="toolkit" frames={16} size={[1600, 900]} play />
      </header>
      <Experience />
    </main>
  )
}
