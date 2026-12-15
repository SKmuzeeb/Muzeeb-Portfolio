/**
 * Draws one scene from objects.js live, so it keeps moving whether or not the
 * page scrolls. Scenes with `live(seconds)` choreograph themselves; the rest
 * sway through their `pose(t)` while their screens play forward and restart.
 * Same studio light as the pre-rendered frames, one soft shadow pass.
 */
import * as THREE from 'three'
import { buildStudio } from './models.js'
import { SCENES } from './objects.js'
import { fontReady, screenTexture } from './screens.js'

const SWAY = 10
const STORY = 9

/** Screen textures, made on first use; `quiet` stops them repainting. */
function textures() {
  const made = {}
  let quiet = false
  const tex = new Proxy(made, {
    get(o, name) {
      if (!o[name]) {
        const t = screenTexture(name, 0.75)
        const paint = t.paint
        let last = -1
        t.paint = (u) => {
          if (quiet || Math.abs(u - last) < 0.004) return
          last = u
          paint(u)
        }
        o[name] = t
      }
      return o[name]
    },
  })
  return { tex, hush: (q) => { quiet = q }, dispose: () => Object.values(made).forEach((t) => t.dispose()) }
}

/** Plays forward over 6.5 s, holds, then starts again. */
const story = (sec) => {
  const k = Math.min(1, (sec % STORY) / 6.5)
  return k * k * (3 - 2 * k)
}


function frame(camera, s) {
  const tan = 2 * Math.tan((camera.fov * Math.PI) / 360)
  const dist = Math.max(s.box[1] / (0.84 * tan), s.box[0] / (0.8 * tan * camera.aspect))
  const pitch = s.pitch ?? 0.19
  const y = s.look ?? s.box[1] * 0.46
  camera.position.set(0, y + Math.sin(pitch) * dist, Math.cos(pitch) * dist)
  camera.lookAt(0, y, 0)
  camera.updateProjectionMatrix()
}

/** Starts drawing `slug` into `canvas`; returns { start, stop, dispose }. */
export async function liveScene(canvas, slug, { still = false } = {}) {
  await fontReady()
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  scene.environment = buildStudio(renderer)
  scene.environmentIntensity = 0.75
  const key = new THREE.DirectionalLight('#fff6ee', 2.2)
  key.position.set(-3.6, 10, 5.4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 28 })
  key.shadow.radius = 6
  key.shadow.bias = -0.0005
  key.shadow.normalBias = 0.03
  scene.add(key)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: '#1d1433', opacity: 0.3 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const screens = textures()
  const s = SCENES[slug](screens.tex)
  scene.add(s.root)
  const move = s.live
    ? (sec) => s.live(sec)
    : (sec) => {
        screens.hush(false)
        s.pose(story(sec))
        screens.hush(true)
        s.pose(0.5 - 0.5 * Math.cos((sec / SWAY) * Math.PI * 2))
      }
  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 80)
  const size = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    frame(camera, s)
  }
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  size()

  let raf = 0
  let clock = still ? (s.live ? 7.6 : 6.5) : 0
  let last = 0
  const draw = () => {
    move(clock)
    renderer.render(scene, camera)
  }
  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    clock += Math.min((now - last) / 1000, 0.05)
    last = now
    draw()
  }
  draw()
  return {
    start() {
      if (still || raf) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    },
    stop() {
      cancelAnimationFrame(raf)
      raf = 0
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      screens.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
