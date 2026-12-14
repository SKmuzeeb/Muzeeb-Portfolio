import Nav from '../components/Nav.jsx'
import { profile } from '../data/site.js'
import { useTitle } from '../hooks.js'

export default function Contact() {
  useTitle('Contact')
  const rows = [
    profile.email && ['Email', profile.email, `mailto:${profile.email}`, 'The quickest way to reach me'],
    ['LinkedIn', 'Message me', profile.linkedin, 'Full-time roles, freelance work and collaboration'],
    ['GitHub', '@SKmuzeeb', profile.github, 'Public code'],
    ['Hire Target', profile.companyEmail, `mailto:${profile.companyEmail}`, 'Questions about HITA or Hirenzo'],
  ].filter(Boolean)
  return (
    <main id="main" className="contact theme-peach">
      <Nav />
      <h1>Tell me what you’re building.</h1>
      <p className="lead">Send the goal, the deadline and anything that worries you. I’ll reply with questions and an honest view on whether I’m a good fit.</p>
      <ul>
        {rows.map(([name, label, href, note]) => (
          <li key={name}>
            <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
              <strong>{name}</strong>
              <span>{note}</span>
              <em>{label}</em>
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}
