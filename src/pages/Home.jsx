import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Hero from '../stage/Hero.jsx'
import Art from '../components/Art.jsx'
import Logo from '../components/Logo.jsx'
import Experience from '../components/Experience.jsx'
import { contentsOf, projects, toolbox } from '../data/projects.js'
import { prefersReduced, useTitle } from '../hooks.js'

const clamp = (v) => Math.max(0, Math.min(1, v))
const covered = (el) => (el ? clamp(1 - el.getBoundingClientRect().top / window.innerHeight) : 0)

/** A panel sticks while the next slides over it, so its turn spans both halves. */
const panelProgress = (canvas) => {
  const panel = canvas.closest('.panel')
  return covered(panel) * 0.55 + covered(panel.nextElementSibling) * 0.45
}

function Panels() {
  const list = useRef(null)
  useEffect(() => {
    if (prefersReduced()) return undefined
    const panels = [...list.current.children]
    let queued = false
    const run = () => {
      queued = false
      panels.forEach((p, i) => {
        if (!panels[i + 1]) return
        const over = covered(panels[i + 1])
        p.firstElementChild.style.transform = over > 0 && over < 1 ? `scale(${1 - over * 0.07})` : ''
        p.firstElementChild.style.opacity = over === 1 ? 0 : ''
      })
    }
    const onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(run)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <ol ref={list} className="panels">
      {projects.map((p) => (
        <li key={p.slug} className="panel">
          <article className={`panel-in theme-${p.theme}`}>
            <div className="panel-copy">
              <p className="where">{p.where}</p>
              <h3 className={p.name.length > 20 ? 'is-long' : undefined}><Link to={`/projects/${p.slug}`}>{p.name}</Link></h3>
              <p className="panel-line">{p.line}</p>
              <ul className="marks" aria-label="Built with">
                {p.stack.slice(0, 6).map(([name]) => <li key={name}><Logo name={name} mono={p.theme === 'plum'} />{name}</li>)}
              </ul>
              <span className="btn" aria-hidden="true">See the project <ArrowRight size={20} /></span>
            </div>
            <Art slug={p.slug} progress={panelProgress} />
          </article>
        </li>
      ))}
    </ol>
  )
}

export default function Home() {
  useTitle()
  return (
    <main id="main">
      <Hero />
      <div className="over">
        <section id="work">
          <div className="index">
            <h2>Four years of work, piece by piece</h2>
            <ul>
              {projects.map((p) => (
                <li key={p.slug}>
                  <h3><Link to={`/projects/${p.slug}`}>{p.name}</Link></h3>
                  <p>{p.where}</p>
                  <ul>{contentsOf(p).map((c) => <li key={c.to}><Link to={c.to}>{c.name}</Link></li>)}</ul>
                </li>
              ))}
            </ul>
          </div>
          <Panels />
        </section>

        <section className="toolbox">
          <h2>What I build with</h2>
          <Art slug="toolkit" frames={16} size={[1600, 900]} />
          <dl>
            {toolbox.map(([layer, tools]) => (
              <div key={layer}>
                <dt>{layer}</dt>
                {tools.map((t) => <dd key={t}><Logo name={t} />{t}</dd>)}
              </div>
            ))}
          </dl>
        </section>

        <Experience />
      </div>
    </main>
  )
}
