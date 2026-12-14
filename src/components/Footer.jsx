import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { profile } from '../data/site.js'

export default function Footer() {
  const { pathname } = useLocation()
  return (
    <footer className="footer">
      {pathname !== '/contact' && (
        <Link to="/contact" className="footer-cta">Let’s work together <ArrowRight aria-hidden="true" /></Link>
      )}
      <div className="footer-row">
        <p>{profile.name}</p>
        <nav aria-label="Footer">
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <Link to="/resume">Resume</Link>
        </nav>
      </div>
    </footer>
  )
}
