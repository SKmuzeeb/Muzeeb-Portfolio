import * as THREE from 'three'
import { buildHita, buildLaptop, buildLogo, buildPhone, buildStudio, buildTablet } from './models.js'
import { fontReady, screenTexture } from './screens.js'

const FOV = 26
const OPEN = -0.3
const SHUT = Math.PI / 2

/** `size` is the world-space box that must fit inside `region` (centre x, centre y, width, height, as viewport fractions). */
const WIDE = { at: [0.35, 1.35, 0], size: [9.7, 3.6], region: [0.635, 0.585, 0.75, 0.66] }
const TALL = { at: [0.1, 1.45, 0], size: [5.1, 3.9], region: [0.5, 0.5, 1, 0.42] }

/** x, z, turn, scale for each object; upright screens get a tighter, stacked group. */
const POSES = {
  wide: {
    laptop: [0.1, 0, -0.26, 1], tablet: [-2.75, -1.75, 0.34, 0.92], phone: [2.95, 0.75, -0.4, 0.8],
    hita: [-2.25, 1.7, 0.2, 0.82], logo: [4.05, -1.9, -0.3, 0.66],
  },
  tall: {
    laptop: [0, 0, -0.2, 1], tablet: [-0.55, -2.6, 0.16, 1.06], phone: [1.72, 1.35, -0.3, 0.72],
    hita: [-1.75, 1.75, 0.2, 0.74], logo: [7, -2, -0.3, 0.9],
  },
}
/** Entrance: delay, length, and where each object starts (x, y offset). */
const ENTER = { tablet: [0.05, 1.1, -9, 0], laptop: [0.15, 1.1, 9, 0], phone: [0.55, 1, 0, 7], logo: [0.7, 0.9, 7, 0], hita: [0.75, 1.3, -8, 0] }

const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const out = (t) => 1 - (1 - t) ** 4
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t

function contactShadow() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64)
  grad.addColorStop(0, 'rgba(22,12,46,.62)')
  grad.addColorStop(0.45, 'rgba(22,12,46,.3)')
  grad.addColorStop(1, 'rgba(22,12,46,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  return (w, d, x = 0, z = 0) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
    )
    m.rotation.x = -Math.PI / 2
    m.position.set(x, 0.004, z)
    m.renderOrder = -1
    return m
  }
}

export function createStage(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  scene.environment = buildStudio(renderer)
  scene.environmentIntensity = 0.72
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 80)

  const key = new THREE.DirectionalLight('#fff6ee', 2.1)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 1, far: 26 })
  key.shadow.radius = 7
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.03
  key.position.set(-5, 9, 6)
  scene.add(key)

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 40),
    new THREE.ShadowMaterial({ color: '#1d1433', opacity: 0.26 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const laptop = buildLaptop()
  const tablet = buildTablet()
  const phone = buildPhone()
  const hita = buildHita()
  const logo = buildLogo()
  tablet.body.rotation.x = -0.06
  phone.body.rotation.x = -0.05

  const blob = contactShadow()
  laptop.root.add(blob(5, 3.7))
  tablet.root.add(blob(5.2, 0.9))
  phone.root.add(blob(2.2, 0.85))
  hita.root.add(blob(1.5, 1.3))
  logo.root.add(blob(1.3, 1.3, -0.95), blob(1.3, 1.3, 0.97))

  const props = { laptop, tablet, phone, hita, logo }
  const holders = {}
  for (const [name, model] of Object.entries(props)) {
    holders[name] = new THREE.Group()
    holders[name].add(model.root)
    scene.add(holders[name])
  }

  const screens = []
  const look = (target, name) => {
    const t = screenTexture(name, window.innerWidth < 800 ? 0.6 : 0.85)
    target.screen.material.emissiveMap = t
    screens.push(t)
  }
  look(laptop, 'hirenzo')
  look(phone, 'hita')
  look(tablet, 'enzoDash')
  fontReady().then(() => {
    for (const s of screens) s.paint(0.9)
    if (!running) frame(performance.now())
  })

  let target = 0
  let progress = 0
  let W = 1
  let H = 1
  let running = false
  let raf = 0
  let last = 0
  let clock = 0
  let tick = 0
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 }

  function resize() {
    W = canvas.clientWidth || 1
    H = canvas.clientHeight || 1
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 800 ? 1.75 : 2))
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    if (!running) frame(performance.now())
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    clock = reduced ? 60 : clock + dt
    progress = reduced ? 0 : progress + (target - progress) * (1 - Math.exp(-dt * 9))

    const portrait = W / H < 0.95
    const pose = portrait ? POSES.tall : POSES.wide
    const k = 1 - Math.exp(-dt * 4)
    pointer.sx += (pointer.x - pointer.sx) * k
    pointer.sy += (pointer.y - pointer.sy) * k

    // In: everything arrives once. Out: the group turns away as you scroll on.
    const leave = ease(clamp(progress))
    for (const name of Object.keys(props)) {
      const [x, z, turn, scale] = pose[name]
      const [delay, length, fromX, fromY] = ENTER[name]
      const t = out(clamp((clock - delay) / length))
      const g = holders[name]
      g.position.set(x + fromX * (1 - t), fromY * (1 - t), z)
      g.rotation.y = turn + (1 - t) * 0.9 + leave * 0.5
      g.scale.setScalar(scale)
      if (name === 'hita') hita.head.rotation.z = -(fromX * (1 - t)) / 0.6 - leave * 1.4
    }
    laptop.lid.rotation.x = mix(SHUT, OPEN, ease(clamp((clock - 0.75) / 1)) * (1 - ease(clamp((progress - 0.15) / 0.75))))

    hita.head.rotation.y = pointer.sx * 0.35
    hita.head.rotation.x = -pointer.sy * 0.18
    const blink = !reduced && clock % 4.6 < 0.12 ? 0.12 : 1
    for (const p of hita.pupils) {
      p.position.x = pointer.sx * 0.045
      p.position.y = pointer.sy * 0.05
      p.parent.scale.y = blink
    }
    logo.root.rotation.y = reduced ? 0 : Math.sin(clock * 0.55) * 0.28
    const drop = clamp((clock - 1.5) / 0.5)
    logo.ball.position.y = (420 - 125.5) * 0.0078 + (1 - drop * drop) * 6 + (drop === 1 && !reduced ? Math.abs(Math.sin((clock - 2) * 1.5)) * 0.07 : 0)

    // One screen repaints per frame, so the three stories stay cheap.
    if (!reduced) {
      tick += 1
      const n = tick % 3
      screens[n].paint((((clock - 1.2 + n * 2.1) / (n === 2 ? 7 : 8)) % 1 + 1) % 1)
    }

    const shot = portrait ? TALL : WIDE
    // Short phones give the words more of the screen and the objects less.
    const r = portrait && H < 700 ? [shot.region[0], shot.region[1] - 0.045, shot.region[2] * 0.78, shot.region[3] * 0.78] : shot.region
    const tan = 2 * Math.tan((FOV * Math.PI) / 360)
    const dist = Math.max(shot.size[1] / (r[3] * tan), shot.size[0] / (r[2] * tan * camera.aspect))
    const yaw = pointer.sx * 0.07
    const pitch = 0.2 - pointer.sy * 0.03 + leave * 0.12
    camera.position.set(
      shot.at[0] + Math.sin(yaw) * Math.cos(pitch) * dist,
      shot.at[1] + Math.sin(pitch) * dist,
      shot.at[2] + Math.cos(yaw) * Math.cos(pitch) * dist,
    )
    camera.lookAt(shot.at[0], shot.at[1], shot.at[2])
    camera.setViewOffset(W, H, (0.5 - r[0]) * W, (0.5 - r[1]) * H, W, H)
    renderer.render(scene, camera)
  }

  function loop(now) {
    frame(now)
    raf = requestAnimationFrame(loop)
  }

  const onPointer = (e) => {
    if (e.pointerType === 'touch') return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = 1 - (e.clientY / window.innerHeight) * 2
  }
  if (!reduced) window.addEventListener('pointermove', onPointer, { passive: true })

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  return {
    setProgress(p) {
      target = clamp(p)
    },
    setRunning(on) {
      if (on === running) return
      running = on
      if (on) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else {
        cancelAnimationFrame(raf)
      }
    },
    dispose() {
      running = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointer)
      for (const s of screens) s.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose?.()
      })
      scene.environment.dispose()
      renderer.dispose()
    },
  }
}
