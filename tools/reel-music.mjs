/** Synthesises the showreel's 15 second track: `node tools/reel-music.mjs out.wav`. 120 bpm, every hit on a cut. */
import fs from 'node:fs'
const SR = 48000
const N = SR * 15
const L = new Float32Array(N)
const R = new Float32Array(N)
const sendL = new Float32Array(N)
const sendR = new Float32Array(N)
const TAU = Math.PI * 2
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
let seed = 7
const noise = () => {
  seed = (seed * 16807) % 2147483647
  return (seed / 2147483647) * 2 - 1
}
/** Adds `fn(time, sampleIndex)` from `at` for `dur` seconds. */
const add = (at, dur, gain, fn, { pan = 0, wet = 0, duck = false } = {}) => {
  const s = Math.round(at * SR)
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4) * 1.414
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4) * 1.414
  for (let i = 0; i < dur * SR && s + i < N; i += 1) {
    if (s + i < 0) continue
    const v = fn(i / SR, i) * (duck ? pump((s + i) / SR) : 1)
    L[s + i] += v * gl
    R[s + i] += v * gr
    sendL[s + i] += v * gl * wet
    sendR[s + i] += v * gr * wet
  }
}
const kicks = []
/** Everything sustained dips on each kick, then swells back. */
const pump = (t) => {
  let d = 9
  for (const k of kicks) if (t >= k) d = Math.min(d, t - k)
  return 0.25 + 0.75 * Math.min(1, d / 0.22) ** 1.5
}
const lowpass = () => {
  let a = 0
  let b = 0
  return (x, cut) => {
    const k = 1 - Math.exp((-TAU * cut) / SR)
    a += (x - a) * k
    b += (a - b) * k
    return b
  }
}

const kick = (t, g = 0.95) => add(t, 0.42, g, (x) => {
  const ph = TAU * (46 * x + (150 / 34) * (1 - Math.exp(-34 * x)))
  return Math.sin(ph) * Math.exp(-7.5 * x) + (x < 0.004 ? noise() * 0.4 : 0)
})
const clap = (t, g = 0.4) => {
  const lp = lowpass()
  add(t, 0.3, g, (x) => {
    const n = noise()
    const env = (x < 0.03 ? Math.exp(-((x * 1000) % 10) * 0.28) : 0) * 0.8 + Math.exp(-18 * x)
    return (n - lp(n, 1100)) * env
  }, { wet: 0.3 })
}
const hat = (t, g = 0.13, len = 60, pan = 0.25) => {
  const lp = lowpass()
  add(t, 0.2, g, (x) => {
    const n = noise()
    return (n - lp(n, 7500)) * Math.exp(-len * x)
  }, { pan })
}
const pluck = (t, m, g = 0.2, pan = 0) => {
  const lp = lowpass()
  const f = hz(m)
  add(t, 0.7, g, (x) => {
    let v = 0
    for (const d of [0.995, 1, 1.006]) v += ((f * d * x) % 1) * 2 - 1
    return lp(v / 3, 500 + 5200 * Math.exp(-11 * x)) * Math.exp(-5 * x) * Math.min(1, x * 400)
  }, { pan, wet: 0.35, duck: true })
}
const pad = (t, dur, notes, g = 0.12) => notes.forEach((m, n) => {
  for (const side of [-1, 1]) {
    const lp = lowpass()
    const f = hz(m) * (1 + side * 0.0035)
    add(t, dur + 0.15, g / notes.length * 2, (x) => {
      const env = Math.min(1, x / 0.03) * Math.min(1, Math.max(0, (dur + 0.15 - x) / 0.15))
      return lp(((f * x + n * 0.37) % 1) * 2 - 1, 900 + 1500 * Math.min(1, x / dur)) * env
    }, { pan: side * 0.75, wet: 0.3, duck: true })
  }
})
const bass = (t, m, dur, g = 0.4) => {
  const lp = lowpass()
  const f = hz(m)
  add(t, dur, g, (x) => {
    const env = Math.min(1, x * 300) * Math.min(1, Math.max(0, (dur - x) / 0.03))
    return (Math.sin(TAU * f * x) * 0.75 + lp(((f * x) % 1) * 2 - 1, 420) * 0.7) * env
  }, { duck: true })
}
/** Air that rises into a cut. */
const whoosh = (end, dur, g = 0.3) => {
  const lo = lowpass()
  const hi = lowpass()
  add(end - dur, dur + 0.12, g, (x) => {
    const u = Math.min(1, x / dur)
    const n = noise()
    const band = lo(n, 500 + 7000 * u * u) - hi(n, 200 + 1800 * u)
    return band * 2.2 * u ** 2.4 * (x > dur ? Math.exp(-(x - dur) * 45) : 1)
  }, { wet: 0.25 })
}
const boom = (t, g = 0.55) => {
  const lp = lowpass()
  add(t, 1.6, g, (x) => Math.sin(TAU * (34 * x + 1.6 * (1 - Math.exp(-14 * x)))) * Math.exp(-3 * x) + lp(noise(), 900) * 0.9 * Math.exp(-7 * x), { wet: 0.35 })
}
const bonk = (t, m, g = 0.35) => add(t, 0.35, g, (x) => {
  const f = hz(m)
  return (Math.sin(TAU * f * x + 2.2 * Math.exp(-26 * x) * Math.sin(TAU * f * 2 * x)) + 0.3 * Math.sin(TAU * f * 3.01 * x) * Math.exp(-30 * x)) * Math.exp(-11 * x)
}, { wet: 0.3 })
const bell = (t, m, g = 0.16, pan = 0) => add(t, 2.4, g, (x) => {
  const f = hz(m)
  return Math.sin(TAU * f * x + 1.4 * Math.exp(-4 * x) * Math.sin(TAU * f * 3.5 * x)) * Math.exp(-2.6 * x)
}, { pan, wet: 0.5 })

/* ── Arrangement ───────────────────────────────────────── */
for (let b = 4; b < 23; b += 1) kicks.push(b * 0.5)
kicks.push(11.5, 12, 12.5, 13)

// 0 to 2: the ball. Three landings, then the swell.
add(0, 0.5, 0.12, (x) => Math.sin(TAU * (1500 * x - 900 * x * x)) * x * 2 * Math.min(1, (0.5 - x) * 40), { wet: 0.3 })
bonk(0.5, 53)
boom(0.5, 0.35)
bonk(1, 57)
boom(1, 0.3)
bonk(1.5, 65, 0.4)
bell(1.5, 81, 0.14)
whoosh(2, 0.45, 0.5)

// 2 to 11.5: the groove, with a new chord every two seconds.
const CHORDS = [[2, [53, 60, 64, 67, 69], 29], [4, [52, 59, 62, 67, 71], 28], [6, [57, 60, 64, 67, 72], 33], [8, [50, 57, 60, 65, 69], 26], [10, [55, 58, 62, 65, 70], 31]]
kicks.forEach((k) => kick(k))
CHORDS.forEach(([t, notes, root]) => {
  const dur = t === 10 ? 1.5 : 2
  pad(t, dur, notes)
  for (let s = 0; s < dur * 8; s += 1) {
    const at = t + s * 0.125
    if ([0, 3, 6, 8, 11, 14].includes(s)) bass(at, root + (s === 11 ? 12 : 0), 0.2)
    if (at >= 4 && [0, 2, 3, 5, 6, 8, 10, 11, 13, 14].includes(s)) pluck(at, notes[(s * 2) % 5] + 12, 0.19, s % 2 ? 0.45 : -0.45)
  }
})
for (let s = 0; s < 76; s += 1) {
  const at = 2 + s * 0.125
  hat(at, s % 4 === 2 ? 0.2 : 0.08, s % 4 === 2 ? 26 : 75, s % 2 ? 0.35 : -0.2)
}
for (let b = 5; b < 23; b += 2) clap(b * 0.5)
// "building": letters land as small blocks.
for (let i = 0; i < 8; i += 1) bonk(3.17 + i * 0.03, 60 + i * 2, 0.1)
for (const c of [4, 5, 6, 7, 8, 9]) whoosh(c, 0.3, 0.28)
boom(2, 0.4)
boom(4, 0.5)
// Fifteen keycaps on sixteenth notes.
const SCALE = [65, 67, 69, 72, 74, 77, 79, 81, 84]
for (let i = 0; i < 15; i += 1) bonk(9 + i * 0.0625, SCALE[(i * 3) % 9], 0.15)
for (let i = 0; i < 12; i += 1) hat(11 + i * (0.5 / 12), 0.05 + i * 0.015, 70, 0)
whoosh(11.5, 0.6, 0.55)

// 11.5 to 15: home chord, then it rings out.
boom(11.5, 0.65)
pad(11.5, 2, [53, 60, 64, 69, 72], 0.17)
for (const [t, r] of [[11.5, 29], [12, 29], [12.5, 24], [13, 29]]) bass(t, r, 0.4, 0.45)
for (let s = 0; s < 16; s += 1) {
  hat(11.5 + s * 0.125, s % 4 === 2 ? 0.18 : 0.07, s % 4 === 2 ? 26 : 75)
  if (s % 3 !== 2 && s < 12) pluck(11.5 + s * 0.125, [65, 72, 76, 81, 84][s % 5], 0.2, s % 2 ? 0.4 : -0.4)
}
clap(12)
clap(12.5)
bonk(13, 65, 0.42)
boom(13, 0.5)
clap(13, 0.3)
;[77, 81, 84, 88].forEach((m, i) => bell(13 + i * 0.125, m, 0.15, i % 2 ? 0.4 : -0.4))
bell(13.5, 89, 0.12)

/* ── Room, loudness, file ──────────────────────────────── */
const verb = (src, taps) => {
  const outp = new Float32Array(N)
  for (const [d, fb] of taps) {
    const buf = new Float32Array(Math.round(d * SR))
    let p = 0
    let damp = 0
    for (let i = 0; i < N; i += 1) {
      const y = buf[p]
      damp += (y - damp) * 0.42
      buf[p] = src[i] + damp * fb
      p = (p + 1) % buf.length
      outp[i] += y / taps.length
    }
  }
  return outp
}
const wl = verb(sendL, [[0.0297, 0.84], [0.0371, 0.83], [0.0411, 0.82], [0.0437, 0.81], [0.0617, 0.78]])
const wr = verb(sendR, [[0.0307, 0.84], [0.0353, 0.83], [0.0421, 0.82], [0.0453, 0.81], [0.0593, 0.78]])
const pcm = Buffer.alloc(44 + N * 4)
let peak = 0
for (let i = 0; i < N; i += 1) {
  const t = i / SR
  const fade = Math.min(1, (15 - t) / 0.7)
  L[i] = Math.tanh((L[i] + wl[i] * 0.8) * 1.15) * fade
  R[i] = Math.tanh((R[i] + wr[i] * 0.8) * 1.15) * fade
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
}
pcm.write('RIFF', 0)
pcm.writeUInt32LE(36 + N * 4, 4)
pcm.write('WAVEfmt ', 8)
pcm.writeUInt32LE(16, 16)
pcm.writeUInt16LE(1, 20)
pcm.writeUInt16LE(2, 22)
pcm.writeUInt32LE(SR, 24)
pcm.writeUInt32LE(SR * 4, 28)
pcm.writeUInt16LE(4, 32)
pcm.writeUInt16LE(16, 34)
pcm.write('data', 36)
pcm.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i += 1) {
  pcm.writeInt16LE(Math.round((L[i] / peak) * 0.89 * 32767), 44 + i * 4)
  pcm.writeInt16LE(Math.round((R[i] / peak) * 0.89 * 32767), 46 + i * 4)
}
fs.writeFileSync(process.argv[2], pcm)
console.log('peak before normalising', peak.toFixed(2))
