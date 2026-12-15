/**
 * One realistic scene per project, built from the shared models plus a few
 * props. Each builder returns { root, box, pose(t) } where t runs 0..1.
 * Used offline by tools/ to render the turntable frames and the showreel.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { LOGOS } from '../data/logos.js'
import { buildHita, buildLaptop, buildLogo, buildPhone, buildTablet } from './models.js'

const std = (color, roughness = 0.5, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
const gloss = (color, roughness = 0.3) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.1 })
const chrome = () => std('#e9e9f0', 0.16, 1)
const rubber = (c = '#221b33') => std(c, 0.72)

const mesh = (geo, mat, [x = 0, y = 0, z = 0] = [], parent) => {
  const m = new THREE.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  parent?.add(m)
  return m
}
const block = (w, h, d, r, mat, at, parent) => mesh(new RoundedBoxGeometry(w, h, d, 6, r), mat, at, parent)
const cyl = (r, h, mat, at, parent, seg = 64) => mesh(new THREE.CylinderGeometry(r, r, h, seg), mat, at, parent)
const wave = (t) => Math.sin(t * Math.PI * 2)
const clamp = (v) => Math.max(0, Math.min(1, v))
const ease = (t) => t * t * (3 - 2 * t)

/** Official mark as raised lettering, `size` units tall, centred on x/y. */
export function mark(name, size, depth, color) {
  const g = new THREE.Group()
  const s = size / 24
  for (const [hex, d] of LOGOS[name]) {
    const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}"/></svg>`)
    const mat = gloss(color || hex, 0.35)
    for (const p of data.paths) {
      for (const shape of p.toShapes()) {
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: depth / s, bevelEnabled: true, bevelSize: 0.12, bevelOffset: -0.12, bevelThickness: 0.2, bevelSegments: 3, curveSegments: 16,
        })
        const m = new THREE.Mesh(geo, mat)
        m.castShadow = true
        g.add(m)
      }
    }
  }
  g.scale.set(s, -s, s)
  const holder = new THREE.Group()
  g.position.set(-size / 2, size / 2, 0)
  holder.add(g)
  return holder
}

/** A heavy glossy app tile carrying a real logo. Stands on y = 0. */
export function tile(name, { size = 1.6, base = '#ffffff', color } = {}) {
  const root = new THREE.Group()
  const d = size * 0.3
  block(size, size, d, size * 0.14, gloss(base, 0.28), [0, size / 2, 0], root)
  const m = mark(name, size * 0.56, size * 0.035, color)
  m.position.set(0, size / 2, d / 2)
  root.add(m)
  return root
}

function envelope() {
  const g = new THREE.Group()
  block(0.92, 0.62, 0.09, 0.04, std('#fffaf2', 0.6), [], g)
  const flap = new THREE.Shape()
  flap.moveTo(-0.42, 0.27)
  flap.lineTo(0.42, 0.27)
  flap.lineTo(0, -0.06)
  mesh(new THREE.ExtrudeGeometry(flap, { depth: 0.02, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 }), std('#f0602f', 0.5), [0, 0, 0.04], g)
  return g
}
function folder() {
  const g = new THREE.Group()
  const mat = std('#ffc247', 0.5)
  block(0.9, 0.62, 0.06, 0.05, std('#f0a91f', 0.5), [0, 0.04, -0.06], g)
  block(0.34, 0.14, 0.06, 0.04, std('#f0a91f', 0.5), [-0.26, 0.36, -0.06], g)
  block(0.74, 0.5, 0.03, 0.02, std('#ffffff', 0.7), [0.02, 0.1, -0.015], g)
  block(0.92, 0.54, 0.06, 0.05, mat, [0, -0.02, 0.05], g)
  return g
}
function sheet() {
  const g = new THREE.Group()
  block(0.62, 0.82, 0.05, 0.04, std('#ffffff', 0.6), [], g)
  const ink = std('#8a84f3', 0.6)
  block(0.28, 0.06, 0.02, 0.01, std('#1d1433', 0.6), [-0.1, 0.26, 0.03], g)
  for (let i = 0; i < 4; i += 1) block(i === 3 ? 0.28 : 0.44, 0.045, 0.02, 0.01, ink, [i === 3 ? -0.08 : 0, 0.1 - i * 0.12, 0.03], g)
  return g
}
function person() {
  const g = new THREE.Group()
  mesh(new THREE.SphereGeometry(0.19, 40, 30), gloss('#9edbc2', 0.4), [0, 0.28, 0], g)
  const body = mesh(new THREE.SphereGeometry(0.34, 40, 30, 0, Math.PI * 2, 0, Math.PI / 2), gloss('#9edbc2', 0.4), [0, -0.26, 0], g)
  body.scale.z = 0.7
  return g
}

/* ── Your products ─────────────────────────────────────── */

function hireTarget() {
  const root = new THREE.Group()
  const logo = buildLogo()
  root.add(logo.root)
  const y = logo.ball.position.y
  return {
    root,
    box: [3.6, 4],
    pose(t) {
      root.rotation.y = -0.62 + t * 1.24
      logo.ball.position.y = y + Math.abs(wave(t)) * 0.28
    },
  }
}

function hita(tex) {
  const root = new THREE.Group()
  const phone = buildPhone()
  phone.screen.material.emissiveMap = tex.hita
  phone.body.rotation.x = -0.05
  const ball = buildHita()
  const card = sheet()
  card.scale.setScalar(1.35)
  root.add(phone.root, ball.root, card)
  phone.root.position.x = -0.55
  ball.root.position.set(1.15, 0, 0.75)
  return {
    root,
    box: [4.1, 3.8],
    pose(t) {
      tex.hita.paint(0.12 + t * 0.82)
      phone.root.rotation.y = 0.5 - t * 0.75
      ball.root.position.x = 1.25 + wave(t) * 0.12
      ball.head.rotation.z = -wave(t) * 0.17
      ball.head.rotation.y = -0.35 + t * 0.6
      card.position.set(1.35, 2.35 + wave(t) * 0.1, -0.35)
      card.rotation.set(0.05, -0.5 + t * 0.5, -0.14)
    },
  }
}

function microphone() {
  const g = new THREE.Group()
  cyl(0.5, 0.08, std('#2a2140', 0.4, 0.6), [0, 0.04, 0], g)
  cyl(0.045, 1.1, chrome(), [0, 0.6, 0], g, 24)
  const head = new THREE.Group()
  head.position.y = 1.62
  g.add(head)
  mesh(new THREE.CapsuleGeometry(0.3, 0.42, 20, 48), std('#5b54d6', 0.32, 0.55), [], head)
  for (let i = 0; i < 9; i += 1) {
    const y = 0.02 + i * 0.056
    const r = y > 0.21 ? Math.sqrt(Math.max(0.005, 0.3 ** 2 - (y - 0.21) ** 2)) : 0.3
    const ring = mesh(new THREE.TorusGeometry(r + 0.004, 0.012, 10, 60), std('#dcd9ee', 0.25, 1), [0, y, 0], head)
    ring.rotation.x = Math.PI / 2
  }
  const band = mesh(new THREE.TorusGeometry(0.31, 0.028, 14, 70), std('#f0602f', 0.35), [0, -0.1, 0], head)
  band.rotation.x = Math.PI / 2
  const yoke = mesh(new THREE.TorusGeometry(0.43, 0.026, 12, 60, Math.PI), chrome(), [0, -0.06, 0], head)
  yoke.rotation.z = Math.PI
  return g
}

function hirenzo(tex) {
  const root = new THREE.Group()
  const laptop = buildLaptop()
  laptop.screen.material.emissiveMap = tex.hirenzo
  const mic = microphone()
  root.add(laptop.root, mic)
  return {
    root,
    box: [5.3, 3.5],
    pose(t) {
      tex.hirenzo.paint(0.1 + t * 0.88)
      laptop.root.position.set(-0.35, 0, 0)
      laptop.root.rotation.y = 0.5 - t * 0.72
      laptop.lid.rotation.x = 1.15 - ease(clamp(t / 0.55)) * 1.45
      mic.position.set(2.05, 0, 0.95)
      mic.rotation.y = -0.5 + t * 0.9
    },
  }
}

function enzo(tex) {
  const root = new THREE.Group()
  const tablet = buildTablet()
  const phone = buildPhone()
  tablet.screen.material.emissiveMap = tex.enzoDash
  phone.screen.material.emissiveMap = tex.enzoPhone
  tablet.body.rotation.x = -0.07
  phone.body.rotation.x = -0.05
  phone.root.scale.setScalar(0.66)
  root.add(tablet.root, phone.root)
  const books = [['#f0602f', 1.5, 0.22], ['#5b54d6', 1.32, 0.18], ['#ffc247', 1.14, 0.2]]
  const stack = new THREE.Group()
  let y = 0
  books.forEach(([c, w, h], i) => {
    const b = new THREE.Group()
    block(w, h, w * 0.7, 0.03, std(c, 0.55), [0, h / 2, 0], b)
    block(w * 0.96, h * 0.7, w * 0.66, 0.01, std('#fffaf0', 0.85), [w * 0.035, h / 2, w * 0.035], b)
    b.position.y = y
    b.rotation.y = [0.14, -0.2, 0.3][i]
    y += h
    stack.add(b)
  })
  root.add(stack)
  return {
    root,
    box: [5.7, 3.3],
    pose(t) {
      tex.enzoDash.paint(0.12 + t * 0.6)
      tex.enzoPhone.paint(0.15 + t * 0.65)
      tablet.root.position.set(-0.3, 0, 0)
      tablet.root.rotation.y = 0.42 - t * 0.6
      phone.root.position.set(1.75, 0, 1.15)
      phone.root.rotation.y = -0.05 - t * 0.4
      stack.position.set(-2.2, 0, 1.45)
      stack.rotation.y = -0.2 + t * 0.5
    },
  }
}

/* ── Work ──────────────────────────────────────────────── */

function migratron() {
  const root = new THREE.Group()
  const from = tile('Google APIs', { size: 1.75 })
  const to = tile('Microsoft Graph', { size: 1.75 })
  from.position.x = -1.95
  to.position.x = 1.95
  root.add(from, to)
  const items = [envelope(), folder(), sheet(), person(), envelope(), sheet()]
  items.forEach((i) => root.add(i))
  return {
    root,
    box: [6, 3.9],
    pose(t) {
      root.rotation.y = -0.2 + t * 0.4
      from.rotation.y = 0.42
      to.rotation.y = -0.42
      fly(t * 0.5)
    },
    /** On the site: the items never stop crossing, about one every 0.7 s. */
    live(sec) {
      root.rotation.y = Math.sin(sec * 0.35) * 0.14
      from.rotation.y = 0.42
      to.rotation.y = -0.42
      const lift = (k) => Math.max(0, Math.sin(k)) * 0.05
      from.position.y = lift(sec * 2.2)
      to.position.y = lift(sec * 2.2 - 1.6)
      fly(sec * 0.24)
    },
  }
  function fly(t) {
      items.forEach((it, i) => {
        const u = (t + i / items.length) % 1
        const a = Math.PI * (1 - u)
        const s = ease(clamp(Math.sin(u * Math.PI) * 2)) * 0.9
        it.scale.setScalar(Math.max(0.001, s))
        it.position.set(Math.cos(a) * 1.95, 2.05 + Math.sin(a) * 1.15, 0.1)
        it.rotation.set(0.1, -0.3 + u * 0.6, (0.5 - u) * 0.5)
      })
  }
}

function site2gym() {
  const root = new THREE.Group()
  const bell = new THREE.Group()
  const iron = std('#2b2342', 0.46, 0.35)
  const body = mesh(new THREE.SphereGeometry(0.86, 64, 48), iron, [0, 0.8, 0], bell)
  body.scale.y = 0.94
  cyl(0.5, 0.06, iron, [0, 0.03, 0], bell)
  const band = mesh(new THREE.TorusGeometry(0.855, 0.05, 16, 90), gloss('#f0602f', 0.35), [0, 0.8, 0], bell)
  band.rotation.x = Math.PI / 2
  const path = new THREE.CatmullRomCurve3([
    [-0.42, 1.4], [-0.56, 1.85], [-0.46, 2.22], [0, 2.34], [0.46, 2.22], [0.56, 1.85], [0.42, 1.4],
  ].map(([x, y]) => new THREE.Vector3(x, y, 0)))
  mesh(new THREE.TubeGeometry(path, 80, 0.125, 24), iron, [], bell)
  root.add(bell)

  const dumb = new THREE.Group()
  const bar = cyl(0.085, 1.4, chrome(), [], dumb)
  bar.rotation.z = Math.PI / 2
  for (const s of [-1, 1]) {
    const head = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.62, 6), rubber(), [s * 0.86, 0, 0], dumb)
    head.rotation.z = Math.PI / 2
    const cap = cyl(0.3, 0.02, gloss('#8a85f2', 0.35), [s * 1.175, 0, 0], dumb)
    cap.rotation.z = Math.PI / 2
  }
  root.add(dumb)

  const card = new THREE.Group()
  block(1.5, 0.95, 0.035, 0.016, gloss('#5b54d6', 0.3), [], card)
  block(0.36, 0.36, 0.02, 0.01, gloss('#ffb796', 0.4), [-0.46, 0.14, 0.02], card)
  block(0.62, 0.07, 0.02, 0.01, std('#ffffff', 0.5), [0.16, 0.24, 0.02], card)
  block(0.42, 0.05, 0.02, 0.01, std('#b9b4fa', 0.5), [0.06, 0.1, 0.02], card)
  block(1.18, 0.14, 0.02, 0.01, std('#ffffff', 0.5), [0, -0.26, 0.02], card)
  root.add(card)
  return {
    root,
    box: [4.7, 3.2],
    pose(t) {
      bell.position.set(-0.55, 0, 0)
      bell.rotation.y = -0.6 + t * 1.3
      dumb.position.set(1.15, 0.4, 0.95)
      dumb.rotation.y = 0.55 - t * 0.55
      card.position.set(1.45, 1.85 + wave(t) * 0.08, -0.3)
      card.rotation.set(-0.08, -0.6 + t * 0.7, 0.1)
    },
  }
}

function payments(tex) {
  const root = new THREE.Group()
  const pos = new THREE.Group()
  const inner = new THREE.Group()
  inner.rotation.x = -0.5
  inner.position.set(0, 1.32, 0)
  pos.add(inner)
  block(1.5, 2.75, 0.42, 0.16, gloss('#f7f5ff', 0.34), [], inner)
  block(1.24, 1.16, 0.06, 0.05, gloss('#0c0816', 0.15), [0, 0.62, 0.205], inner)
  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(1.14, 1.06),
    new THREE.MeshStandardMaterial({ color: '#000', roughness: 0.3, emissive: '#fff', emissiveMap: tex.paid }),
  )
  lcd.position.set(0, 0.62, 0.237)
  inner.add(lcd)
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const col = r === 3 ? ['#e0562b', '#d9d5e8', '#17a673'][c] : '#d9d5e8'
      block(0.33, 0.21, 0.08, 0.035, std(col, 0.5), [(c - 1) * 0.4, -0.2 - r * 0.29, 0.22], inner)
    }
  }
  block(1.1, 0.5, 1.1, 0.12, gloss('#d8d3ec', 0.4), [0, 0.25, -0.35], pos)
  root.add(pos)

  const stripe = tile('Stripe', { size: 1.35, base: '#635bff', color: '#ffffff' })
  root.add(stripe)

  const card = new THREE.Group()
  block(1.75, 1.1, 0.04, 0.018, gloss('#f0602f', 0.26), [], card)
  block(0.28, 0.21, 0.02, 0.01, std('#f6d77a', 0.25, 0.9), [-0.56, 0.1, 0.022], card)
  for (let i = 0; i < 4; i += 1) block(0.27, 0.05, 0.015, 0.006, std('#ffe3d6', 0.5), [-0.57 + i * 0.36, -0.18, 0.022], card)
  block(0.5, 0.05, 0.015, 0.006, std('#ffe3d6', 0.5), [-0.455, -0.37, 0.022], card)
  root.add(card)
  return {
    root,
    box: [5.1, 3.5],
    pose(t) {
      pos.rotation.y = 0.32 - t * 0.5
      pos.position.set(-0.25, 0, 0)
      stripe.position.set(-1.85, 0, 0.75)
      stripe.rotation.y = 0.55 - t * 0.35
      const tap = ease(clamp(t < 0.5 ? t / 0.42 : (1 - t) / 0.42))
      card.position.set(1.75 - tap * 0.55, 2.25 - tap * 0.1, 0.75)
      card.rotation.set(-0.35, -0.55 + tap * 0.3, 0.22 - tap * 0.12)
    },
  }
}

function employee(tex) {
  const root = new THREE.Group()
  const clock = new THREE.Group()
  const rim = mesh(new THREE.TorusGeometry(1.3, 0.13, 28, 110), gloss('#5b54d6', 0.3), [], clock)
  rim.castShadow = true
  const face = cyl(1.28, 0.12, std('#fffdf8', 0.55), [0, 0, -0.04], clock, 90)
  face.rotation.x = Math.PI / 2
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2
    const big = i % 3 === 0
    const m = block(big ? 0.075 : 0.045, big ? 0.24 : 0.13, 0.03, 0.012, std('#1d1433', 0.5), [Math.sin(a) * 1.03, Math.cos(a) * 1.03, 0.035], clock)
    m.rotation.z = -a
  }
  const hand = (w, len, color, z) => {
    const g = new THREE.Group()
    block(w, len, 0.035, 0.016, std(color, 0.45), [0, len / 2 - 0.09, 0], g)
    g.position.z = z
    clock.add(g)
    return g
  }
  const hour = hand(0.1, 0.72, '#1d1433', 0.07)
  const minute = hand(0.07, 1.02, '#1d1433', 0.11)
  const second = hand(0.03, 1.06, '#f0602f', 0.15)
  const pin = cyl(0.08, 0.08, gloss('#f0602f'), [0, 0, 0.16], clock, 30)
  pin.rotation.x = Math.PI / 2
  clock.position.y = 1.43
  root.add(clock)

  const badge = new THREE.Group()
  block(1.15, 1.6, 0.05, 0.024, gloss('#ffffff', 0.3), [], badge)
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(1.07, 1.5),
    new THREE.MeshStandardMaterial({ map: tex.badge, roughness: 0.45 }),
  )
  art.position.z = 0.027
  badge.add(art)
  block(0.26, 0.2, 0.08, 0.03, chrome(), [0, 0.88, 0], badge)
  const strap = new THREE.CatmullRomCurve3(
    [[0, 0.94], [-0.2, 1.3], [-0.34, 1.75], [-0.2, 2.12], [0.06, 2.2], [0.3, 2.06], [0.36, 1.7], [0.2, 1.28], [0, 0.94]]
      .map(([x, y], i) => new THREE.Vector3(x, y, (i - 4) * 0.02)),
  )
  mesh(new THREE.TubeGeometry(strap, 120, 0.042, 12), std('#f0602f', 0.7), [], badge)
  root.add(badge)
  return {
    root,
    box: [4.5, 3.4],
    pose(t) {
      clock.position.x = -0.65
      clock.rotation.y = 0.4 - t * 0.6
      hour.rotation.z = -(Math.PI * 2 * (9 + t * 1)) / 12
      minute.rotation.z = -Math.PI * 2 * t
      second.rotation.z = -Math.PI * 2 * ((t * 3) % 1)
      badge.position.set(1.4, 1.2, 0.85)
      badge.rotation.set(0, -0.5 + t * 0.7, wave(t) * 0.07)
    },
  }
}

function training() {
  const root = new THREE.Group()
  const cal = new THREE.Group()
  const inner = new THREE.Group()
  inner.rotation.x = -0.24
  inner.position.y = 1.35
  cal.add(inner)
  block(3.1, 2.6, 0.14, 0.06, gloss('#ffffff', 0.4), [], inner)
  block(3.1, 0.52, 0.17, 0.06, gloss('#f0602f', 0.35), [0, 1.06, 0.01], inner)
  const back = block(2.9, 2.4, 0.08, 0.03, std('#d8d3ec', 0.6), [0, 1.2, -0.72], cal)
  back.rotation.x = 0.3
  for (let i = 0; i < 7; i += 1) {
    const r = mesh(new THREE.TorusGeometry(0.1, 0.022, 12, 40), chrome(), [-1.2 + i * 0.4, 1.34, -0.02], inner)
    r.rotation.y = Math.PI / 2
  }
  const busy = new Set([1, 5, 6, 9, 13, 14, 17])
  let chosen = null
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const i = r * 5 + c
      const color = i === 12 ? '#f0602f' : busy.has(i) ? '#8a85f2' : '#ece9f8'
      const b = block(0.48, 0.37, 0.1, 0.045, gloss(color, 0.42), [(c - 2) * 0.57, 0.52 - r * 0.46, 0.1], inner)
      if (i === 12) chosen = b
    }
  }
  root.add(cal)

  const watch = new THREE.Group()
  const shell = cyl(0.72, 0.28, std('#f3c14b', 0.28, 0.75), [], watch, 80)
  shell.rotation.x = Math.PI / 2
  const dial = cyl(0.61, 0.03, std('#fffdf8', 0.5), [0, 0, 0.14], watch, 80)
  dial.rotation.x = Math.PI / 2
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2
    const m = block(0.03, i % 3 ? 0.07 : 0.13, 0.02, 0.008, std('#1d1433', 0.5), [Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0.16], watch)
    m.rotation.z = -a
  }
  cyl(0.1, 0.22, chrome(), [0, 0.82, 0], watch, 30)
  cyl(0.15, 0.1, chrome(), [0, 0.96, 0], watch, 30)
  const ring = mesh(new THREE.TorusGeometry(0.18, 0.03, 14, 50), chrome(), [0, 1.14, 0], watch)
  ring.rotation.y = 0.3
  const needle = new THREE.Group()
  block(0.035, 0.56, 0.02, 0.01, std('#e0562b', 0.4), [0, 0.2, 0], needle)
  needle.position.z = 0.19
  watch.add(needle)
  root.add(watch)
  return {
    root,
    box: [4.7, 3.2],
    pose(t) {
      cal.position.x = -0.45
      cal.rotation.y = 0.45 - t * 0.65
      chosen.position.z = 0.1 + ease(clamp(Math.sin(t * Math.PI) * 1.3)) * 0.34
      watch.position.set(1.65, 0.73, 1.05)
      watch.rotation.set(-0.12, -0.45 + t * 0.55, 0)
      needle.rotation.z = -Math.PI * 2 * t
    },
  }
}

/* ── The toolbox: real logos as keycaps ────────────────── */

const KEYS = [
  ['React', '#20232b', '#7fe0fb'], ['TypeScript', '#3178c6', '#ffffff'], ['Node.js', '#ffffff'], ['PostgreSQL', '#ffffff'], ['JavaScript', '#1d1433'],
  ['NestJS', '#ffffff'], ['AWS Lambda', '#f08322', '#ffffff'], ['Stripe', '#635bff', '#ffffff'], ['MongoDB', '#12352b', '#5fe08a'], ['Google APIs', '#ffffff'],
  ['Microsoft Graph', '#ffffff'], ['Fastify', '#1d1433', '#ffffff'], ['Three.js', '#ffffff', '#1d1433'], ['LangGraph', '#1c3c3c', '#ffffff'], ['Prisma', '#cdc8fb', '#1d1433'],
]
function toolkit() {
  const root = new THREE.Group()
  const keys = KEYS.map(([name, base, color], i) => {
    const key = new THREE.Group()
    block(1.5, 0.62, 1.5, 0.2, gloss(base, 0.3), [0, 0.31, 0], key)
    const m = mark(name, 0.82, 0.05, color)
    m.rotation.x = -Math.PI / 2
    m.position.y = 0.615
    key.add(m)
    key.position.set((i % 5 - 2) * 1.68, 0, (Math.floor(i / 5) - 1) * 1.68)
    root.add(key)
    return key
  })
  return {
    root,
    box: [8.9, 5],
    size: [1600, 900],
    pitch: 0.92,
    look: 0.2,
    pose(t) {
      root.rotation.y = -0.2 + t * 0.4
      keys.forEach((k, i) => {
        const far = (i % 5) * 0.11 + Math.floor(i / 5) * 0.13
        const u = clamp(1 - Math.abs(t * 1.5 - 0.25 - far) / 0.3)
        k.position.y = ease(u) * 0.75
        k.rotation.z = ease(u) * 0.1
      })
    },
    /**
     * On the site: the keys drop in one after another, land with a squash and
     * settle; after that a wave of hops runs across the board every few seconds.
     */
    live(sec) {
      root.rotation.y = -0.08 + Math.sin(sec * 0.3) * 0.06
      keys.forEach((k, i) => {
        const col = i % 5
        const row = Math.floor(i / 5)
        const at = DROP[i] * 0.07
        const u = clamp((sec - at) / 0.42)
        let y = (1 - u * u) * 7
        let land = sec - at - 0.42
        let tilt = (1 - u) * (i % 2 ? 0.5 : -0.5)
        const lap = sec - 1.9
        if (lap > 0) {
          const n = Math.floor(lap / 3.2)
          const order = n % 2 ? 4 - col + row : col + (2 - row)
          const k0 = (lap % 3.2) - order * 0.075
          if (k0 > 0 && k0 < 0.46) {
            const q = k0 / 0.46
            y = 4 * q * (1 - q) * 0.95
            tilt = Math.sin(q * Math.PI) * (n % 2 ? -0.12 : 0.12)
          }
          if (k0 >= 0.46) land = k0 - 0.46
          else if (k0 > -0.12 && k0 <= 0) land = -1 - k0
        }
        // A squash on landing that springs back; a small crouch before a hop.
        let sq = 0
        if (land >= 0 && land < 0.8) sq = Math.exp(-land * 9) * Math.cos(land * 30) * 0.28
        else if (land < -1) sq = (-land - 1) * 1.2
        k.position.y = y
        k.rotation.z = tilt
        k.scale.set(1 + sq * 0.35, Math.max(0.6, 1 - sq), 1 + sq * 0.35)
        k.visible = u > 0
      })
    },
  }
}
const DROP = [7, 2, 12, 0, 9, 5, 14, 3, 10, 1, 8, 6, 13, 4, 11]

export const SCENES = {
  toolkit,
  'hire-target': hireTarget,
  hita,
  hirenzo,
  'enzo-schools': enzo,
  migratron,
  site2gym,
  'payment-workflows': payments,
  'employee-club-management': employee,
  'personal-training': training,
}
