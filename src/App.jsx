import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Footer from './components/Footer.jsx'

const Project = lazy(() => import('./pages/Project.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Resume = lazy(() => import('./pages/Resume.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

/** New page: start at the top, or at the section named in the address. */
function ScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const el = hash && document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Suspense fallback={<div className="page-wait" role="status"><span className="sr">Loading</span></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<Project />} />
          <Route path="/projects/:slug/:part" element={<Project />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/resume" element={<Resume />} />
          {/* Addresses from the previous version of the site. */}
          <Route path="/projects/payment-workflows" element={<Navigate to="/projects/site2gym/supplements" replace />} />
          <Route path="/projects/employee-club-management" element={<Navigate to="/projects/site2gym/staff-day" replace />} />
          <Route path="/projects/personal-training" element={<Navigate to="/projects/site2gym/personal-training" replace />} />
          <Route path="/projects" element={<Navigate to="/#work" replace />} />
          <Route path="/case-studies" element={<Navigate to="/#work" replace />} />
          <Route path="/experience" element={<Navigate to="/about" replace />} />
          <Route path="/tech-stack" element={<Navigate to="/about" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
        {/* Inside Suspense, so it runs once the page it scrolls exists. */}
        <ScrollOnNavigate />
      </Suspense>
    </>
  )
}
