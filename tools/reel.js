/**
 * The 15 second showreel. 120 bpm, so a beat is half a second and every cut
 * lands on one. `window.shot(t, sub)` draws one frame, with `sub` sub-frames
 * averaged for motion blur, and returns a JPEG.
 */
import * as THREE from 'three'
import '@fontsource-variable/mona-sans/wdth.css'
import { SCENES } from '../src/stage/objects.js'
import { buildHita, buildLaptop, buildLogo, buildPhone, buildTablet } from '../src/stage/models.js'
import { buildSet, loadTextures, moveKey } from './studio.js'

/** `?tall` renders a 1080 by 1920 cut for Reels and Shorts. */
const TALL = new URLSearchParams(location.search).has('tall')
const W = TALL ? 1080 : 1920
const H = TALL ? 1920 : 1080
const C = { ink: '#1d1433', paper: '#f5f3fb', plum: '#2d1f52', lilac: '#cdc8fb', peach: '#ffb796', iris: '#a39ef8', mint: '#9edbc2', butter: '#ffd98a', deep: '#5b54d6', ember: '#f0602f' }

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (t, a, b) => clamp((t - a) / (b - a))
const mix = (a, b, t) => a + (b - a) * t
const out = (t) => 1 - (1 - t) ** 4
const inn = (t) => t * t * t
const inout = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const spring = (t, f = 2.6, d = 5.5) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(f * Math.PI * t))

/* ── Type ──────────────────────────────────────────────── */
const face = (g, size, weight = 820) => {
  g.font = `${weight} ${size}px "Mona Sans Variable"`
  g.fontStretch = 'expanded'
  g.letterSpacing = `${-size * 0.04}px`
  g.textAlign = 'left'
  g.textBaseline = 'alphabetic'
}
const fit = (g, text, width, weight) => {
  face(g, 100, weight)
  return (100 * width) / g.measureText(text).width
}
/** Draws a word letter by letter; `move(i, n)` gives each one its own transform. */
function letters(g, text, cx, y, size, color, move = () => ({}), weight = 820) {
  face(g, size, weight)
  const full = g.measureText(text).width
  const x0 = cx - full / 2
  g.fillStyle = color
  const boxes = []
  for (let i = 0; i < text.length; i += 1) {
    const x = x0 + g.measureText(text.slice(0, i)).width
    const w = g.measureText(text[i]).width
    const m = move(i, text.length)
    boxes.push({ x: x + w / 2, w })
    if (m.a === 0) continue
    g.save()
    g.globalAlpha *= m.a ?? 1
    g.translate(x + w / 2 + (m.x || 0), y + (m.y || 0))
    g.rotate(m.r || 0)
    g.scale(m.sx ?? 1, m.sy ?? 1)
    g.fillText(text[i], -w / 2, 0)
    g.restore()
  }
  return boxes
}

/* ── 3D set ────────────────────────────────────────────── */
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setSize(W, H, false)
const set = buildSet(renderer)
set.userData.key.position.set(-3.6, 10, 5.4)
set.userData.key.shadow.radius = 6
const camera = new THREE.PerspectiveCamera(24, W / H, 0.3, 120)
const tex = await loadTextures()
let onSet = null

function render(g, root, cam) {
  if (onSet !== root) {
    if (onSet) set.remove(onSet)
    set.add(root)
    onSet = root
  }
  cam()
  camera.updateProjectionMatrix()
  renderer.render(set, camera)
  g.drawImage(renderer.domElement, 0, 0, W, H)
}
/** Frames an object's box; dolly < 1 is closer, `up` lifts the view, roll tilts it. */
const framed = (s, { dolly = 1, yaw = 0, pitch = 0.19, roll = 0, down = 0, side = 0, fill = 0.74 } = {}) => () => {
  const tan = 2 * Math.tan((24 * Math.PI) / 360)
  const dist = Math.max(s.box[1] / (fill * tan), s.box[0] / (fill * tan * camera.aspect)) * dolly
  const y = s.box[1] * 0.46
  camera.position.set(Math.sin(yaw) * dist * Math.cos(pitch), y + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist)
  camera.lookAt(0, y, 0)
  camera.rotateZ(roll)
  camera.setViewOffset(W, H, -side * W, -down * H, W, H)
}

const props = Object.fromEntries(['hita', 'hirenzo', 'enzo-schools', 'migratron', 'site2gym', 'toolkit'].map((k) => [k, SCENES[k](tex)]))

/* ── 1. A ball drops, a name lands (0 to 2) ─────────────── */
const ball = new THREE.Group()
const sphere = new THREE.Mesh(
  new THREE.SphereGeometry(1, 72, 54),
  new THREE.MeshPhysicalMaterial({ color: C.ember, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }),
)
sphere.castShadow = true
ball.add(sphere)
const flatCam = () => {
  camera.clearViewOffset()
  camera.position.set(0, 1.2, 16)
  camera.lookAt(0, 1.2, 0)
}
const perPx = (2 * 16 * Math.tan((24 * Math.PI) / 360)) / H
const world = (x, y) => [(x - W / 2) * perPx, 1.2 - (y - H / 2) * perPx]

function opening(g, t) {
  g.fillStyle = C.lilac
  g.fillRect(0, 0, W, H)
  const size = TALL ? fit(g, 'Muzeeb', W * 0.86) : fit(g, 'Muzeeb Shaik', W * 0.9)
  // Tall: the name sits on two lines and the ball hops down from one to the other.
  const baseA = TALL ? H * 0.5 : H * 0.63
  const baseB = TALL ? baseA + size * 0.92 : baseA
  const base = t < 0.5 ? baseA : baseB
  const hit = [0.5, 1, 1.5]
  const wobble = (i, n, at) => {
    const d = Math.abs(i / n - 0.5) * 0.12
    const k = t - at - d
    return k > 0 ? Math.exp(-7 * k) * Math.sin(k * 26) * 0.16 : 0
  }
  const pop = (start) => (i, n) => {
    const k = t - start - i * 0.022
    if (k < 0) return { a: 0 }
    const s = spring(k * 1.9, 2.4, 5)
    const q = wobble(i, n, hit[2])
    return { sy: mix(0.05, 1, s) * (1 - q), sx: mix(1.7, 1, s) * (1 + q * 0.6), a: 1 }
  }
  // The dot of the last i is missing until the ball becomes it.
  face(g, size)
  const full = g.measureText('Muzeeb Shaik').width
  const left = (W - full) / 2
  const w1 = g.measureText('Muzeeb').width
  const w2 = g.measureText('Shaık').width
  letters(g, 'Muzeeb', TALL ? W / 2 : left + w1 / 2, baseA, size, C.deep, pop(hit[0]))
  const second = letters(g, 'Shaık', TALL ? W / 2 : left + full - w2 / 2, baseB, size, C.deep, pop(hit[1]))
  const dot = [second[3].x, baseB - size * 0.655]
  const r0 = size * 0.36
  const r1 = size * 0.1

  const floor = baseA - r0
  const floor2 = baseB - r0
  let p
  let r = r0
  let sq
  if (t < hit[0]) {
    const k = t / hit[0]
    p = [W * 0.5, mix(-r0 * 2.4, floor, k * k)]
    sq = 1 + k * 0.14
  } else if (t < hit[1]) {
    const k = (t - hit[0]) / 0.5
    p = [mix(W * 0.5, W * 0.6, k), mix(floor, floor2, k) - 4 * k * (1 - k) * H * (TALL ? 0.2 : 0.36)]
    sq = 1 - 0.34 * Math.exp(-k * 15) + (k > 0.6 ? 0.06 : 0)
  } else if (t < hit[2]) {
    const k = (t - hit[1]) / 0.5
    p = [mix(W * 0.6, dot[0], inout(k) * 0.3 + k * 0.7), mix(floor2, dot[1], k) - 4 * k * (1 - k) * H * (TALL ? 0.2 : 0.34)]
    r = mix(r0, r1, out(k))
    sq = 1 - 0.34 * Math.exp(-k * 15)
  } else {
    const k = t - hit[2]
    p = dot
    sq = 1 - 0.4 * Math.exp(-k * 11) * Math.cos(k * 30)
    r = r1 * (1 + inn(span(t, 1.76, 2)) * 60)
  }
  // While it is falling, the shadow under it says where it will land.
  if (t < hit[2]) {
    const near = clamp(1 - (base - r - p[1]) / (H * 0.7))
    g.save()
    g.globalAlpha = 0.3 * near * (1 - span(t, 1.05, 1.3))
    g.fillStyle = C.ink
    g.filter = `blur(${mix(40, 10, near)}px)`
    g.beginPath()
    g.ellipse(p[0] + (1 - near) * 60, base + 4, r * mix(1.3, 0.9, near), r * 0.14, 0, 0, 7)
    g.fill()
    g.restore()
  }
  const [x, y] = world(...p)
  ball.position.set(0, 0, 0)
  sphere.position.set(x, y - r * perPx * (1 - sq), 0)
  sphere.scale.set((r * perPx) / Math.sqrt(sq), r * perPx * sq, r * perPx)
  if (t > 1.86) {
    // Past this size the ball is the next background.
    g.fillStyle = C.ember
    g.beginPath()
    g.arc(p[0], p[1], r * 1.01, 0, 7)
    g.fill()
  } else {
    set.userData.floor.visible = false
    render(g, ball, flatCam)
    set.userData.floor.visible = true
  }
}

/* ── 2. Four years building products (2 to 4) ───────────── */
/** Tall frames stretch the words upward to fill the height. */
const V = TALL ? 2.1 : 1
function words(g, t) {
  const b = Math.min(3, Math.floor(t / 0.5))
  const k = t - b * 0.5
  if (b === 0) {
    g.fillStyle = C.ember
    g.fillRect(0, 0, W, H)
    const rows = TALL ? 7 : 4
    const gap = TALL ? H * 0.138 : H * 0.24
    const size = TALL ? Math.min(fit(g, 'Four', W * 0.94) / 2.15, gap / 0.74) : H * 0.285
    for (let i = 0; i < rows; i += 1) {
      const s = spring((k - i * 0.065) * 4, 2, 5.5)
      if (k < i * 0.065) continue
      const x = W / 2 + (i % 2 ? 1 : -1) * (1 - s) * W * 0.7
      g.save()
      g.translate(x, (TALL ? H * 0.115 : H * 0.228) + i * gap)
      g.scale(2.15, 1)
      letters(g, 'Four', 0, 0, size, i === rows - 1 ? C.ink : C.butter)
      g.restore()
    }
  } else if (b === 1) {
    g.fillStyle = C.plum
    g.fillRect(0, 0, W, H)
    const size = fit(g, 'years', W * 0.94)
    letters(g, 'years', W / 2, H * 0.63, size, C.lilac, (i) => {
      const s = spring((k - i * 0.018 + 0.04) * 3.4, 2, 5)
      return { y: (i % 2 ? -1 : 1) * (1 - s) * H * 0.9, r: (i % 2 ? 1 : -1) * (1 - s) * 0.5, sy: V }
    })
  } else if (b === 2) {
    g.fillStyle = C.mint
    g.fillRect(0, 0, W, H)
    const size = fit(g, 'building', W * 0.9)
    letters(g, 'building', W / 2, H * 0.94, size, '#0f5c48', (i) => {
      const d = [0, 3, 1, 5, 2, 6, 4, 7][i] * 0.03
      const u = clamp((k - d) / 0.17)
      const land = Math.exp(-(k - d - 0.17) * 16)
      const q = u === 1 ? 0.3 * land : 0
      return { y: (u * u - 1) * H * 1.1, sy: (1.9 - q) * (TALL ? 1.6 : 1), sx: 1 + q * 0.35 }
    })
  } else {
    g.fillStyle = C.ink
    g.fillRect(0, 0, W, H)
    const size = fit(g, 'products', W * 0.9)
    face(g, size)
    const full = g.measureText('products').width
    const ox = (W - full) / 2 + g.measureText('pr').width + g.measureText('o').width * 0.48
    const oy = H * 0.6 - size * 0.265 * V
    // Dive through the counter of the o.
    const z = Math.exp(inn(span(k, 0.14, 0.5)) * 4.6)
    const m = inout(span(k, 0.12, 0.42))
    const cx = mix(ox, W / 2, m)
    const cy = mix(oy, H / 2, m)
    if (k > 0.14) {
      g.save()
      g.beginPath()
      g.ellipse(cx, cy, size * 0.2 * z, size * 0.2 * z * V, 0, 0, 7)
      g.clip()
      project(g, 0, k - 0.5)
      g.restore()
    }
    g.save()
    g.translate(cx, cy)
    g.scale(z, z)
    g.translate(-ox, -oy)
    letters(g, 'products', W / 2, H * 0.6, size, C.lilac, (i) => {
      const s = spring((k - i * 0.01 + 0.03) * 4.5, 1.9, 6)
      return { sy: s * V, a: 1 }
    })
    g.restore()
  }
}
/* ── 3. Five projects, one second each (4 to 9) ─────────── */
const SHOWS = [
  ['hita', 'HITA', ['Career', 'coach'], C.butter, C.ember, 0.66],
  ['hirenzo', 'Hirenzo', ['AI', 'interviewer'], C.iris, C.plum, 0.6],
  ['enzo-schools', 'Enzo', ['Runs a', 'whole', 'school'], C.mint, '#0f5c48', 0.58],
  ['migratron', 'Migratron', ['Google', 'to Microsoft'], C.plum, C.deep, 0.6],
  ['site2gym', 'Site2Gym', ['Gyms, trainers', 'and payments'], C.peach, C.ink, 0.62],
]
function project(g, n, t) {
  const [key, name, note, bg, ink, fill] = SHOWS[n]
  const s = props[key]
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  const size = Math.min(fit(g, name, W * 0.96), H * 0.62)
  face(g, size)
  const tall = size * 0.72
  const dir = n % 2 ? -1 : 1
  letters(g, name, W / 2, H * 0.075 + tall, size, ink, (i, count) => {
    const q = spring((t + 0.06 - (dir > 0 ? i : count - i) * 0.018) * 2.8, 2, 5.5)
    return { y: (1 - q) * H * 0.8, sy: mix(1.8, 1, clamp(q)) }
  })
  const arrive = spring((t + 0.1) * 2.1, 1.6, 5)
  s.pose(clamp(0.06 + out(clamp(t / 0.9)) * 0.66 + t * 0.14))
  render(g, s.root, framed(s, {
    dolly: mix(2.6, 1, arrive) - t * 0.05,
    yaw: dir * (1 - arrive) * 1.5,
    roll: dir * (1 - arrive) * 0.35,
    down: (TALL ? -0.03 : 0.115) + (1 - arrive) * 0.3,
    side: TALL ? 0 : 0.075,
    fill: TALL ? Math.min(0.96, fill * 1.45) : fill,
  }))
  note.forEach((line, i) => {
    const c = out(span(t, 0.12 + i * 0.06, 0.42 + i * 0.06))
    face(g, TALL ? 70 : 62, 660)
    g.globalAlpha = c
    g.fillStyle = bg === C.plum ? '#ffffff' : C.ink
    g.fillText(line, (TALL ? W * 0.06 : W * 0.035) - (1 - c) * 120, H * (TALL ? 0.94 : 0.925) - (note.length - 1 - i) * (TALL ? 78 : 68))
  })
  g.globalAlpha = 1
}

/* ── 4. The stack, as keycaps (9 to 11.5) ───────────────── */
function stack(g, t) {
  g.fillStyle = C.butter
  g.fillRect(0, 0, W, H)
  const s = props.toolkit
  s.pose(0)
  s.root.rotation.y = 0
  const order = [7, 2, 12, 0, 9, 5, 14, 3, 10, 1, 8, 6, 13, 4, 11]
  s.root.children.forEach((key, i) => {
    const at = order.indexOf(i) * 0.0625 - 0.125
    const u = clamp((t - at + 0.12) / 0.24)
    const land = u === 1 ? Math.exp(-(t - at - 0.12) * 14) : 0
    const press = Math.max(0, Math.sin(clamp((t - 1.5 - (i % 5) * 0.06 - Math.floor(i / 5) * 0.05) / 0.4) * Math.PI))
    key.position.y = (1 - u * u) * 16 + press * 1
    key.scale.set(1 + land * 0.09, 1 - land * 0.3, 1 + land * 0.09)
    key.rotation.set((1 - u) * 0.8, 0, (1 - u) * (i % 2 ? 1.1 : -1.1) + press * 0.12)
    key.visible = u > 0
  })
  const k = inout(clamp(t / 2.5))
  render(g, s.root, () => {
    camera.clearViewOffset()
    const yaw = mix(-0.75, 0.42, k)
    const pitch = mix(0.62, 1.02, k)
    const d = (mix(13.5, 18.2, k) + inn(span(t, 2.2, 2.5)) * -13) * (TALL ? 1.45 : 1)
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d)
    camera.lookAt(0, 0.2, 0)
    camera.rotateZ(mix(0.1, -0.05, k))
  })
}

/* ── 5. Everyone on stage (11.5 to 15) ──────────────────── */
const cast = {
  tablet: [buildTablet(), -2.75, -1.75, 0.34, 0.92, 0.02, -14, 0],
  laptop: [buildLaptop(), 0, 0, -0.14, 1, 0.1, 0, 12],
  phone: [buildPhone(), 2.95, 0.75, -0.4, 0.8, 0.22, 13, 0],
  logo: [buildLogo(), 4.6, -1.7, -0.3, 0.72, 0.34, 13, 0],
  hita: [buildHita(), -2.15, 1.7, 0.2, 0.82, 0.42, -13, 0],
}
const troupe = new THREE.Group()
for (const c of Object.values(cast)) troupe.add(c[0].root)
// Tall frames gather the cast into a tighter, deeper group.
if (TALL) {
  const at = { tablet: [-1.1, -3.4, 0.9], laptop: [0.1, -0.6, 0.95], phone: [1.65, 2.3, 0.8], logo: [1.85, -3.3, 0.72], hita: [-1.35, 2.6, 0.82] }
  for (const [k, [x, z, sc]] of Object.entries(at)) Object.assign(cast[k], { 1: x, 2: z, 4: sc })
}
cast.laptop[0].screen.material.emissiveMap = tex.hirenzo
cast.phone[0].screen.material.emissiveMap = tex.hita
cast.tablet[0].screen.material.emissiveMap = tex.enzoDash
cast.tablet[0].body.rotation.x = -0.06
cast.phone[0].body.rotation.x = -0.05

function finale(g, t) {
  g.fillStyle = C.lilac
  g.fillRect(0, 0, W, H)
  const drop = (lag) => (i) => {
    const s = spring((t - 0.28 - (i + lag) * 0.016) * 2.6, 2, 5)
    return { y: (1 - s) * -H * 0.5, sy: mix(1.7, 1, clamp(s)) }
  }
  if (TALL) {
    const size = fit(g, 'Muzeeb', W * 0.84)
    letters(g, 'Muzeeb', W / 2, H * 0.2, size, C.deep, drop(0))
    letters(g, 'Shaik', W / 2, H * 0.2 + size * 0.92, size, C.deep, drop(7))
  } else letters(g, 'Muzeeb Shaik', W / 2, H * 0.335, fit(g, 'Muzeeb Shaik', W * 0.92), C.deep, drop(0))
  tex.hirenzo.paint(0.1 + (t / 3.5) * 0.86)
  tex.hita.paint(0.1 + (t / 3.5) * 0.82)
  tex.enzoDash.paint(0.05 + (t / 3.5) * 0.7)
  for (const [name, [m, x, z, turn, scale, at, fx, fy]] of Object.entries(cast)) {
    const s = spring((t - at + 0.1) * 1.9, 1.35, 5)
    m.root.position.set(x + fx * (1 - s), Math.max(0, fy * (1 - s)), z)
    m.root.rotation.y = turn + (1 - s) * 1.4 + (t - 1.5) * 0.035
    m.root.scale.setScalar(scale)
    if (name === 'hita') {
      m.head.rotation.z = -(fx * (1 - s)) / 0.6
      const look = out(span(t, 1.6, 2)) * (1 - out(span(t, 2.6, 2.9)))
      m.pupils.forEach((p) => {
        p.position.set(look * 0.04, look * 0.05, 0.04)
        p.parent.scale.y = t > 2.3 && t < 2.4 ? 0.12 : 1
      })
      m.head.rotation.y = look * 0.4
    }
  }
  cast.laptop[0].lid.rotation.x = mix(Math.PI / 2, -0.3, spring((t - 0.5) * 1.3, 1.2, 4.5))
  // The ball that opened the film drops back into place.
  const u = clamp((t - 1.15) / 0.35)
  const rest = (420 - 125.5) * 0.0078
  const after = t - 1.5
  cast.logo[0].ball.position.y = rest + (1 - u * u) * 9 + (after > 0 ? Math.abs(Math.sin(after * 6.3)) * 0.8 * Math.exp(-after * 3.4) : 0)
  render(g, troupe, () => {
    const d = mix(18.6, 17.2, out(clamp(t / 3.5))) * (TALL ? 1.5 : 1)
    const yaw = mix(0.1, -0.03, out(clamp(t / 3.5)))
    const tilt = TALL ? 0.5 : 0.2
    camera.position.set(0.4 + Math.sin(yaw) * d, 1.2 + Math.sin(tilt) * d, Math.cos(yaw) * Math.cos(tilt) * d)
    camera.lookAt(0.4, 1.2, 0)
    camera.setViewOffset(W, H, 0, -H * (TALL ? 0.1 : 0.115), W, H)
  })
  const c = out(span(t, 1.5, 1.9))
  g.globalAlpha = c
  letters(g, 'Full stack developer', W / 2, H * (TALL ? 0.93 : 0.945) + (1 - c) * 50, TALL ? 64 : 54, C.ink, undefined, 640)
  g.globalAlpha = 1
}

/* ── Cut list ──────────────────────────────────────────── */
const wipe = {
  circle(g, k) {
    g.arc(W / 2, H / 2, inout(k) * Math.hypot(W, H) * 0.52, 0, 7)
  },
  bars(g, k) {
    for (let i = 0; i < 8; i += 1) {
      const u = inout(clamp(k * 1.7 - i * 0.1))
      g.rect((i * W) / 8 - 1, i % 2 ? H * (1 - u) : 0, W / 8 + 2, H * u)
    }
  },
  slant(g, k) {
    const x = mix(-W * 0.35, W * 1.35, inout(k))
    g.moveTo(-W, -1)
    g.lineTo(x + W * 0.16, -1)
    g.lineTo(x - W * 0.16, H + 1)
    g.lineTo(-W, H + 1)
  },
  drop(g, k) {
    const u = inout(k)
    g.ellipse(W / 2, 0, W * 0.95 * (0.3 + u), H * 1.5 * u, 0, 0, 7)
  },
}
/** start, draw(local time), how it arrives, and how long that takes (ending on the beat). */
const CUTS = [
  [0, opening],
  [2, words],
  ...SHOWS.map((_, n) => [4 + n, (g, t) => project(g, n, t), n === 0 ? null : ['bars', 'slant', 'circle', 'drop'][n - 1], 0.22]),
  [9, stack, 'slant', 0.24],
  [11.5, finale, 'circle', 0.26],
]

function draw(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalAlpha = 1
  let i = CUTS.length - 1
  while (CUTS[i][0] > t) i -= 1
  CUTS[i][1](g, t - CUTS[i][0])
  const next = CUTS[i + 1]
  if (!next || !next[2]) return
  const early = next[3]
  if (t < next[0] - early) return
  g.save()
  g.beginPath()
  wipe[next[2]](g, (t - next[0] + early) / early)
  g.clip()
  next[1](g, t - next[0])
  g.restore()
}

/* ── Output ────────────────────────────────────────────── */
const work = document.createElement('canvas')
work.width = W
work.height = H
const wg = work.getContext('2d')
const film = document.createElement('canvas')
film.width = W
film.height = H
document.body.append(film)
const fg = film.getContext('2d')

window.shot = (t, sub = 1) => {
  for (let i = 0; i < sub; i += 1) {
    // A 180 degree shutter: the blur covers half of each frame.
    if (sub > 1) moveKey(set.userData.key, i, sub, 1)
    draw(wg, clamp(t + (i / sub) * (0.5 / 60), 0, 14.999))
    fg.globalAlpha = 1 / (i + 1)
    fg.drawImage(work, 0, 0)
  }
  return film.toDataURL('image/jpeg', 0.95)
}
window.ready = true
