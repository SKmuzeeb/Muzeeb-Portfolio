import { useEffect, useRef, useState } from 'react'
import Nav from '../components/Nav.jsx'
import Film from '../components/Film.jsx'
import { prefersReduced } from '../hooks.js'

/** The opening: name, one sentence, and the products on a live 3D set. */
export default function Hero() {
  const section = useRef(null)
  const canvas = useRef(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    let stage = null
    let gone = false
    let visible = true
    const reduced = prefersReduced()
    const onScroll = () => {
      const p = window.scrollY / window.innerHeight
      visible = p < 1
      stage?.setProgress(p)
      run()
    }
    const run = () => {
      if (!reduced) stage?.setRunning(visible && !document.hidden)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', run)

    import('./createStage.js')
      .then(({ createStage }) => {
        if (gone) return
        stage = createStage(canvas.current, { reduced })
        onScroll()
        setState('ready')
      })
      .catch(() => {
        // No WebGL: a still picture of the same set takes its place.
        if (!gone) setState('failed')
      })

    return () => {
      gone = true
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', run)
      stage?.dispose()
    }
  }, [])

  return (
    <section ref={section} className={`hero is-${state}`}>
      <Nav />
      <h1><span>Muzeeb</span> <span>Shaik</span></h1>
      <div className="hero-copy">
        <p>Full stack developer. Four years of building software, from the database to the last pixel.</p>
        <div className="actions">
          <a className="btn" href="#work">See the projects</a>
          <Film className="link" src="/media/showreel.mp4" title="Showreel">Play the showreel</Film>
        </div>
      </div>
      {state === 'failed' ? <img className="hero-still" src="/objects/hirenzo/20.webp" alt="" /> : <canvas ref={canvas} aria-hidden="true" />}
    </section>
  )
}
