/**
 * What the devices show: drawn graphics, not screenshots. Each painter gets a
 * 2D context, its size, and `u`, a 0..1 position in a looping little story.
 */
import * as THREE from 'three'

const FONT = '"Mona Sans Variable", system-ui, sans-serif'
const clamp = (v) => Math.max(0, Math.min(1, v))
const span = (u, a, b) => clamp((u - a) / (b - a))
const out = (t) => 1 - (1 - t) ** 4
const back = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2

const round = (g, x, y, w, h, r, fill) => {
  g.fillStyle = fill
  g.beginPath()
  g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
  g.fill()
}
const disc = (g, x, y, r, fill) => {
  g.fillStyle = fill
  g.beginPath()
  g.arc(x, y, Math.max(0, r), 0, Math.PI * 2)
  g.fill()
}
const type = (g, text, x, y, size, color, weight = 700, align = 'left') => {
  g.font = `${weight} ${size}px ${FONT}`
  g.letterSpacing = `${-size * 0.03}px`
  g.textAlign = align
  g.fillStyle = color
  g.fillText(text, x, y)
}
/** Lines whose words arrive one after another as t goes 0..1. */
const spoken = (g, lines, x, y, size, color, t) => {
  const total = lines.join(' ').split(' ').length
  let n = 0
  g.font = `720 ${size}px ${FONT}`
  g.letterSpacing = `${-size * 0.03}px`
  g.textAlign = 'left'
  g.fillStyle = color
  lines.forEach((line, i) => {
    let cx = x
    for (const word of line.split(' ')) {
      const k = out(clamp(t * (total + 3) - n) )
      g.globalAlpha = k
      g.fillText(word, cx, y + i * size * 1.1 + (1 - k) * size * 0.35)
      cx += g.measureText(`${word} `).width
      n += 1
    }
  })
  g.globalAlpha = 1
}
const voice = (g, x, y, w, h, n, u, level, color) => {
  const step = w / n
  for (let i = 0; i < n; i += 1) {
    const env = Math.sin(((i + 0.5) / n) * Math.PI)
    const s = Math.abs(Math.sin(i * 1.7 + u * 62) * Math.sin(i * 0.63 - u * 41))
    const bar = step * 0.56 + h * env * (0.16 + s * 0.84) * level
    round(g, x + i * step + step * 0.22, y - bar / 2, step * 0.56, bar, step, color)
  }
}
const tick = (g, x, y, s, color, t = 1) => {
  g.strokeStyle = color
  g.lineWidth = s * 0.24
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.setLineDash([s * 2.2 * t, s * 4])
  g.beginPath()
  g.moveTo(x - s * 0.48, y + s * 0.02)
  g.lineTo(x - s * 0.12, y + s * 0.38)
  g.lineTo(x + s * 0.52, y - s * 0.36)
  g.stroke()
  g.setLineDash([])
}

/** HITA: hear a question, answer out loud, get told what to fix. */
function hita(g, W, H, u) {
  g.fillStyle = '#ffb796'
  g.fillRect(0, 0, W, H)
  const m = W * 0.09
  spoken(g, ['Tell me', 'about a', 'project', 'you led.'], m, H * 0.2, W * 0.175, '#1d1433', span(u, 0, 0.2))
  const level = span(u, 0.22, 0.3) * (1 - span(u, 0.6, 0.68))
  voice(g, m, H * 0.585, W - m * 2, H * 0.16, 19, u, level, '#e0562b')
  const k = out(span(u, 0.66, 0.78)) * (1 - span(u, 0.96, 1))
  const y = H * (1.02 - 0.3 * k)
  round(g, m * 0.5, y, W - m, H * 0.4, W * 0.11, '#1d1433')
  disc(g, m * 0.5 + W * 0.17, y + W * 0.18, W * 0.095 * back(span(u, 0.74, 0.84)), '#9edbc2')
  if (u > 0.78) tick(g, m * 0.5 + W * 0.17, y + W * 0.18, W * 0.085, '#1d1433', span(u, 0.78, 0.86))
  type(g, 'Clear answer.', m * 0.5 + W * 0.32, y + W * 0.165, W * 0.078, '#ffffff')
  type(g, 'Now add a result.', m * 0.5 + W * 0.32, y + W * 0.26, W * 0.062, '#cdc8fb', 500)
}

/** Hirenzo: ask, listen, score out of five. */
function hirenzo(g, W, H, u) {
  g.fillStyle = '#1a1230'
  g.fillRect(0, 0, W, H)
  const cx = W * 0.2
  const cy = H * 0.5
  const level = span(u, 0.24, 0.32) * (1 - span(u, 0.62, 0.7))
  for (let i = 3; i > 0; i -= 1) {
    const s = 1 + level * 0.16 * Math.abs(Math.sin(u * 48 + i))
    disc(g, cx, cy, H * (0.15 + i * 0.062) * s, ['#4a3fb0', '#35297a', '#261c52'][i - 1])
  }
  disc(g, cx, cy, H * 0.16, '#a39ef8')
  const lid = u % 0.25 < 0.012 ? 0.15 : 1
  for (const s of [-1, 1]) round(g, cx + s * H * 0.054 - H * 0.016, cy - H * 0.036 * lid, H * 0.032, H * 0.072 * lid, H, '#1a1230')
  const x = W * 0.43
  spoken(g, ['How do you stop', 'double bookings?'], x, H * 0.33, W * 0.058, '#ffffff', span(u, 0, 0.2))
  voice(g, x, H * 0.56, W * 0.48, H * 0.17, 30, u, level, '#ff9e73')
  const k = span(u, 0.68, 0.9)
  for (let i = 0; i < 5; i += 1) {
    const p = back(clamp(k * 6 - i))
    disc(g, x + H * 0.052 + i * H * 0.135, H * 0.79, H * 0.047, '#35297a')
    if (i < 4 && k * 6 > i) disc(g, x + H * 0.052 + i * H * 0.135, H * 0.79, H * 0.047 * p, '#9edbc2')
  }
  g.globalAlpha = span(u, 0.84, 0.9)
  type(g, '4 of 5', W * 0.91, H * 0.818, W * 0.04, '#ffffff', 700, 'right')
  g.globalAlpha = 1
}

const ABSENT = new Set([8, 21])
/** Enzo Schools: the register fills in, and the week is already planned. */
function enzoDash(g, W, H, u) {
  g.fillStyle = '#f1faf6'
  g.fillRect(0, 0, W, H)
  const p = W * 0.03
  const lw = W * 0.45
  round(g, p, p, lw, H - p * 2, W * 0.026, '#0f5c48')
  type(g, 'Class 8A', p * 2.2, p + H * 0.145, W * 0.05, '#ffffff')
  const t = span(u, 0.04, 0.62)
  let here = 0
  for (let i = 0; i < 30; i += 1) {
    const k = back(clamp(t * 34 - i))
    const x = p * 2.2 + W * 0.026 + (i % 6) * W * 0.0655
    const y = H * 0.345 + Math.floor(i / 6) * H * 0.131
    disc(g, x, y, W * 0.026, '#1d7a61')
    if (t * 34 > i) {
      disc(g, x, y, W * 0.026 * k, ABSENT.has(i) ? '#ff9e73' : '#9edbc2')
      if (!ABSENT.has(i)) here += 1
    }
  }
  type(g, `${here}/30`, p + lw - p * 1.2, p + H * 0.145, W * 0.05, '#9edbc2', 700, 'right')

  const x0 = p * 2 + lw
  const cw = (W - x0 - p) / 5
  const colors = ['#a39ef8', '#ffb796', '#9edbc2', '#5b54d6', '#ffd27a']
  const plan = ['01203', '13042', '20314', '42130']
  'MTWTF'.split('').forEach((d, c) => {
    type(g, d, x0 + cw * (c + 0.5), p + H * 0.1, W * 0.032, '#0f5c48', 700, 'center')
    plan.forEach((row, r) => {
      const k = out(span(u, 0.08 + (c + r) * 0.035, 0.22 + (c + r) * 0.035))
      const h = H * 0.178
      const y = p + H * 0.145 + r * H * 0.2
      g.globalAlpha = k
      round(g, x0 + cw * c + cw * 0.06, y + (1 - k) * 30, cw * 0.88, h, W * 0.014, colors[+row[c]])
      g.globalAlpha = 1
    })
  })
}

/** Enzo Schools on a student's phone: today, in four blocks. */
function enzoPhone(g, W, H, u) {
  g.fillStyle = '#9edbc2'
  g.fillRect(0, 0, W, H)
  const m = W * 0.08
  type(g, 'Today', m, H * 0.17, W * 0.2, '#0c3f32', 760)
  const rows = [['Maths', '9:00', '#5b54d6', '#fff'], ['Science', '10:00', '#ffb796', '#1d1433'], ['English', '11:00', '#0f5c48', '#fff'], ['Art', '12:00', '#ffd27a', '#1d1433']]
  rows.forEach(([name, time, bg, fg], i) => {
    const k = out(span(u, 0.05 + i * 0.07, 0.25 + i * 0.07))
    const y = H * 0.225 + i * H * 0.183
    g.globalAlpha = k
    round(g, m + (1 - k) * W * 0.3, y, W - m * 2, H * 0.168, W * 0.085, bg)
    type(g, name, m + W * 0.08 + (1 - k) * W * 0.3, y + H * 0.075, W * 0.105, fg)
    type(g, time, m + W * 0.08 + (1 - k) * W * 0.3, y + H * 0.125, W * 0.07, fg, 480)
    g.globalAlpha = 1
    const done = span(u, 0.45 + i * 0.1, 0.53 + i * 0.1)
    if (done > 0 && i < 3) {
      disc(g, W - m - W * 0.14, y + H * 0.084, W * 0.07 * back(done), '#ffffff')
      tick(g, W - m - W * 0.14, y + H * 0.084, W * 0.058, '#0f5c48', done)
    }
  })
}

function paid(g, W, H) {
  g.fillStyle = '#0c0816'
  g.fillRect(0, 0, W, H)
  disc(g, W / 2, H * 0.36, W * 0.17, '#9edbc2')
  tick(g, W / 2, H * 0.36, W * 0.15, '#0c0816')
  type(g, 'Paid', W / 2, H * 0.82, W * 0.19, '#ffffff', 700, 'center')
}

function badge(g, W, H) {
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#5b54d6'
  g.fillRect(0, 0, W, H * 0.21)
  const cx = W / 2
  const cy = H * 0.41
  const r = W * 0.24
  disc(g, cx, cy, r, '#cdc8fb')
  g.save()
  g.beginPath()
  g.arc(cx, cy, r, 0, Math.PI * 2)
  g.clip()
  disc(g, cx, cy - r * 0.22, r * 0.38, '#5b54d6')
  g.beginPath()
  g.ellipse(cx, cy + r, r * 0.74, r * 0.68, 0, 0, Math.PI * 2)
  g.fill()
  g.restore()
  type(g, 'Staff', cx, H * 0.72, W * 0.13, '#1d1433', 720, 'center')
  let x = W * 0.21
  for (let i = 0; x < W * 0.78; i += 1) {
    const w = 5 + ((i * 7) % 4) * 4
    g.fillStyle = '#1d1433'
    g.fillRect(x, H * 0.82, w, H * 0.1)
    x += w + 6 + ((i * 5) % 3) * 4
  }
}

const PAINT = {
  hita: [hita, 820, 1796],
  hirenzo: [hirenzo, 1600, 900],
  enzoDash: [enzoDash, 1600, 906],
  enzoPhone: [enzoPhone, 820, 1796],
  paid: [paid, 570, 530],
  badge: [badge, 856, 1200],
}

/** A live texture. Call `paint(u)` to move its story. */
export function screenTexture(name, scale = 1) {
  const [draw, w, h] = PAINT[name]
  const c = document.createElement('canvas')
  c.width = Math.round(w * scale)
  c.height = Math.round(h * scale)
  const g = c.getContext('2d')
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.paint = (u) => {
    draw(g, c.width, c.height, clamp(u))
    tex.needsUpdate = true
  }
  tex.paint(0.9)
  return tex
}

export const fontReady = () =>
  Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 40px "Mona Sans Variable"`)))
