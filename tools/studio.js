/** Offline studio: window.shoot(slug, t, w, h) returns one transparent WebP frame. */
import * as THREE from 'three'
import '@fontsource-variable/mona-sans/wdth.css'
import { buildStudio } from '../src/stage/models.js'
import { fontReady, screenTexture } from '../src/stage/screens.js'
import { SCENES } from '../src/stage/objects.js'

export async function loadTextures() {
  await fontReady()
  return Object.fromEntries(['hita', 'hirenzo', 'enzoDash', 'enzoPhone', 'paid', 'badge'].map((n) => [n, screenTexture(n)]))
}

export function buildSet(renderer) {
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  scene.environment = buildStudio(renderer)
  scene.environmentIntensity = 0.75
  const key = new THREE.DirectionalLight('#fff6ee', 2.2)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, near: 1, far: 26 })
  key.shadow.radius = 3
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.02
  key.position.set(-5, 9, 6)
  scene.add(key)
  scene.userData.key = key
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: '#1d1433', opacity: 0.36 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)
  scene.userData.floor = floor
  return scene
}

/** Walks the key light over a disc, so averaged passes give real soft shadows. */
export function moveKey(key, i, n, spread = 1.5) {
  const r = Math.sqrt((i + 0.5) / n) * spread
  const a = i * 2.39996
  key.position.set(-3.6 + Math.cos(a) * r, 10, 5.4 + Math.sin(a) * r)
}

export function frameCamera(camera, s, k = [0.8, 0.84]) {
  const tan = 2 * Math.tan((camera.fov * Math.PI) / 360)
  const dist = Math.max(s.box[1] / (k[1] * tan), s.box[0] / (k[0] * tan * camera.aspect))
  const pitch = s.pitch ?? 0.19
  const y = s.look ?? s.box[1] * 0.46
  camera.position.set(0, y + Math.sin(pitch) * dist, Math.cos(pitch) * dist)
  camera.lookAt(0, y, 0)
  camera.updateProjectionMatrix()
}

if (document.title === 'Render studio') {
  const SS = 2
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  document.body.append(renderer.domElement)
  const scene = buildSet(renderer)
  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 80)
  const tex = await loadTextures()
  const cache = {}
  let shown = null
  const out = document.createElement('canvas')
  const g = out.getContext('2d', { willReadFrequently: true })
  const small = document.createElement('canvas')

  window.shoot = (slug, t, passes) => {
    const s = (cache[slug] ||= SCENES[slug](tex))
    const [w, h] = s.size || [1100, 900]
    if (shown !== s) {
      if (shown) scene.remove(shown.root)
      scene.add(s.root)
      shown = s
    }
    s.pose(t)
    renderer.setSize(w * SS, h * SS, false)
    camera.aspect = w / h
    frameCamera(camera, s)
    out.width = w
    out.height = h
    g.imageSmoothingQuality = 'high'
    const sum = new Float32Array(w * h * 4)
    for (let i = 0; i < passes; i += 1) {
      moveKey(scene.userData.key, i, passes)
      renderer.render(scene, camera)
      g.clearRect(0, 0, w, h)
      g.drawImage(renderer.domElement, 0, 0, w, h)
      const d = g.getImageData(0, 0, w, h).data
      for (let n = 0; n < d.length; n += 4) {
        const a = d[n + 3]
        sum[n] += d[n] * a
        sum[n + 1] += d[n + 1] * a
        sum[n + 2] += d[n + 2] * a
        sum[n + 3] += a
      }
    }
    const img = g.createImageData(w, h)
    for (let n = 0; n < sum.length; n += 4) {
      const a = sum[n + 3]
      if (!a) continue
      // Shadows fade before the picture's edge, so no panel ever shows a cut.
      const x = (n / 4) % w
      const y = Math.floor(n / 4 / w)
      const edge = Math.min(1, Math.min(x, w - 1 - x, y, h - 1 - y) / (w * 0.06))
      img.data[n] = sum[n] / a
      img.data[n + 1] = sum[n + 1] / a
      img.data[n + 2] = sum[n + 2] / a
      img.data[n + 3] = (a / passes) * edge * edge * (3 - 2 * edge)
    }
    g.putImageData(img, 0, 0)
    small.width = Math.round(w * 0.6)
    small.height = Math.round(h * 0.6)
    const sg = small.getContext('2d')
    sg.imageSmoothingQuality = 'high'
    sg.drawImage(out, 0, 0, small.width, small.height)
    return [out.toDataURL('image/webp', 0.82), small.toDataURL('image/webp', 0.8)]
  }
  window.ready = Object.keys(SCENES)
}
