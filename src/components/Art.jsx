import { useEffect, useRef, useState } from 'react'
import { prefersReduced } from '../hooks.js'

const clamp = (v) => Math.max(0, Math.min(1, v))
const loadLive = () => import('../stage/live.js')

/** 0 as the element enters at the bottom of the screen, 1 as it leaves at the top. */
const passing = (el) => {
  const r = el.getBoundingClientRect()
  return clamp((window.innerHeight - r.top) / (window.innerHeight + r.height))
}

/**
 * A turntable: pre-rendered frames of a 3D object drawn to a canvas and turned
 * by `progress(el)` (scroll), or by itself once when `play` is set. The pointer
 * nudges it either way. Frames load near the screen and are let go when far.
 */
/** Every scene is drawn live (stage/live.js); without WebGL, its pre-rendered frames stand in. */
export default function Art(props) {
  const [failed, setFailed] = useState(false)
  return failed ? <FrameArt {...props} /> : <LiveArt {...props} onFail={() => setFailed(true)} />
}

/** Draws the scene live once it nears the screen, and runs it only while it is on it. */
function LiveArt({ slug, size = [1100, 900], className = '', onFail }) {
  const ref = useRef(null)
  const fail = useRef(onFail)
  useEffect(() => { fail.current = onFail }, [onFail])
  useEffect(() => {
    const canvas = ref.current
    let live = null
    let seen = false
    let gone = false
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || live) return
      near.disconnect()
      loadLive()
        .then(({ liveScene }) => liveScene(canvas, slug, { still: prefersReduced() }))
        .then((made) => {
          if (gone) return made.dispose()
          live = made
          if (seen) live.start()
        })
        .catch(() => !gone && fail.current?.())
    }, { rootMargin: '60%' })
    const here = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen) live?.start()
      else live?.stop()
    })
    near.observe(canvas)
    here.observe(canvas)
    return () => {
      gone = true
      near.disconnect()
      here.disconnect()
      live?.dispose()
    }
  }, [slug])
  return <canvas ref={ref} className={`art ${className}`} style={{ aspectRatio: `${size[0]} / ${size[1]}` }} aria-hidden="true" />
}

function FrameArt({ slug, frames = 24, size = [1100, 900], progress = passing, play = false, className = '' }) {
  const ref = useRef(null)
  const turn = useRef(progress)
  useEffect(() => { turn.current = progress }, [progress])

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const still = prefersReduced()
    const small = canvas.clientWidth * Math.min(window.devicePixelRatio, 2) < 680
    canvas.width = small ? Math.round(size[0] * 0.6) : size[0]
    canvas.height = small ? Math.round(size[1] * 0.6) : size[1]

    let images = []
    let at = -1
    let shown = null
    let raf = 0
    let last = 0
    let born = 0
    let nudge = 0
    let sx = 0

    const paint = () => {
      const want = Math.round(clamp(at) * (frames - 1))
      let best = null
      for (let d = 0; d < frames && !best; d += 1) best = images[want - d]?.ready ? images[want - d] : images[want + d]?.ready ? images[want + d] : null
      if (!best || best === shown) return
      shown = best
      g.clearRect(0, 0, canvas.width, canvas.height)
      g.drawImage(best, 0, 0, canvas.width, canvas.height)
    }
    const step = (now) => {
      raf = requestAnimationFrame(step)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      let goal
      if (play) {
        born ||= now
        goal = 1 - (1 - clamp((now - born - 150) / 2200)) ** 3
      } else goal = turn.current(canvas)
      sx += (nudge - sx) * (1 - Math.exp(-dt * 5))
      goal = clamp(goal - (play ? 0.12 : 0) + sx * 0.12)
      at = at < 0 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 10))
      paint()
    }
    const load = () => {
      if (images.length) return
      const folder = `/objects/${slug}/${small ? 's/' : ''}`
      const order = [...Array(frames).keys()].sort((a, b) => Math.abs(a - frames / 2) - Math.abs(b - frames / 2))
      images = Array(frames)
      const set = images
      for (const i of still ? order.slice(0, 1) : order) {
        const img = new Image()
        img.onload = () => {
          img.ready = true
          if (set === images && (still || !shown)) paint()
        }
        img.src = `${folder}${String(i).padStart(2, '0')}.webp`
        set[i] = img
      }
    }

    if (still) at = 0.5
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) load()
      else images = []
    }, { rootMargin: '120%' })
    const here = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting && !still) {
        last = performance.now()
        raf = requestAnimationFrame(step)
      }
    })
    near.observe(canvas)
    here.observe(canvas)
    const onPointer = (e) => {
      if (e.pointerType !== 'touch') nudge = (e.clientX / window.innerWidth) * 2 - 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      near.disconnect()
      here.disconnect()
      window.removeEventListener('pointermove', onPointer)
      images = []
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- size is a constant per slug
  }, [slug, frames, play])

  return <canvas ref={ref} className={`art ${className}`} style={{ aspectRatio: `${size[0]} / ${size[1]}` }} aria-hidden="true" />
}
