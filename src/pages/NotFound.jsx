import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import { useTitle } from '../hooks.js'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <main id="main" className="lost theme-iris">
      <Nav />
      <h1>This page isn’t here.</h1>
      <p className="lead">The address may have changed when I rebuilt the site.</p>
      <Link className="btn" to="/">Go to the home page</Link>
    </main>
  )
}
