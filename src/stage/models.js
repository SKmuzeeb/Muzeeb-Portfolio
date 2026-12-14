/**
 * Product-render models, built in code at real proportions (1 unit = 10 cm).
 * Every model stands on y = 0, so the stage can slide it along the floor.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'

function roundedShape(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/** A machined slab: rounded outline with a chamfered edge that catches light. */
function slab(w, h, d, r, bevel) {
  const g = new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, r - bevel), {
    depth: d - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 5,
    curveSegments: 20,
  })
  g.translate(0, 0, -(d - bevel * 2) / 2)
  return g
}

/** Flat rounded panel whose UVs run 0..1, so a video fills it edge to edge. */
function panel(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 20)
  const p = g.attributes.position
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i += 1) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

const metal = (color, roughness = 0.34) =>
  new THREE.MeshStandardMaterial({ color, metalness: 1, roughness })

const glass = () =>
  new THREE.MeshPhysicalMaterial({
    color: '#050409', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.7,
  })

/** Lit from behind by its own picture, with real reflections on top. */
const display = () =>
  new THREE.MeshStandardMaterial({
    color: '#000000', roughness: 0.16, emissive: '#ffffff', emissiveIntensity: 0.94, envMapIntensity: 0.32,
  })

const shadowed = (mesh, receive = true) => {
  mesh.castShadow = true
  mesh.receiveShadow = receive
  return mesh
}

/** Handheld slab (phone or tablet) standing on its edge, leaning back slightly. */
function handheld({ w, h, d, r, bezel, color, screenRadius }) {
  const root = new THREE.Group()
  const body = new THREE.Group()
  body.position.y = h / 2
  root.add(body)

  body.add(shadowed(new THREE.Mesh(slab(w, h, d, r, 0.028), metal(color, 0.26))))

  const face = new THREE.Mesh(panel(w - 0.045, h - 0.045, r - 0.02), glass())
  face.position.z = d / 2 + 0.001
  body.add(face)

  const screen = new THREE.Mesh(panel(w - bezel * 2, h - bezel * 2, screenRadius), display())
  screen.position.z = d / 2 + 0.003
  body.add(screen)

  return { root, body, screen, w, h, d }
}

export function buildPhone() {
  const m = handheld({ w: 1.62, h: 3.4, d: 0.17, r: 0.27, bezel: 0.062, color: '#dcd7e6', screenRadius: 0.215 })
  const { body, w, h, d } = m

  const island = new THREE.Mesh(panel(0.4, 0.105, 0.052), new THREE.MeshBasicMaterial({ color: '#000' }))
  island.position.set(0, h / 2 - 0.19, d / 2 + 0.005)
  body.add(island)

  const side = metal('#cbc5d8', 0.28)
  for (const [x, y, len] of [[w / 2, 0.55, 0.42], [-w / 2, 0.82, 0.26], [-w / 2, 0.46, 0.26]]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.03, len, 0.07, 3, 0.014), side)
    b.position.set(x, y, 0)
    body.add(b)
  }
  return m
}

export function buildTablet() {
  const m = handheld({ w: 4.5, h: 2.66, d: 0.13, r: 0.2, bezel: 0.13, color: '#e4e7ea', screenRadius: 0.08 })
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.02, 20), new THREE.MeshBasicMaterial({ color: '#1b2233' }))
  cam.position.set(0, m.h / 2 - 0.066, m.d / 2 + 0.005)
  m.body.add(cam)
  return m
}

/** Laptop with an instanced keyboard and a lid that opens on a real hinge. */
export function buildLaptop() {
  const W = 3.9
  const D = 2.62
  const T = 0.11
  const root = new THREE.Group()
  const alu = metal('#e6e4ec', 0.38)

  const base = shadowed(new THREE.Mesh(slab(W, D, T, 0.16, 0.022), alu))
  base.rotation.x = -Math.PI / 2
  base.position.y = T / 2 + 0.02
  root.add(base)
  const top = T + 0.02

  const flat = (geo, mat, x, y, z) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    root.add(mesh)
    return mesh
  }

  flat(panel(3.36, 1.28, 0.06), metal('#8f8a9d', 0.6), 0, top + 0.001, -0.32)
  flat(panel(1.36, 0.82, 0.05), metal('#efedf4', 0.3), 0, top + 0.002, 0.83)
  // Thumb scoop on the front edge.
  flat(panel(0.5, 0.05, 0.02), metal('#77718a', 0.5), 0, top + 0.002, D / 2 - 0.045)

  const rows = [14, 14, 14, 13, 12]
  const keys = []
  const pitch = 3.28 / 14
  rows.forEach((n, r) => {
    const width = 3.28 / n
    for (let i = 0; i < n; i += 1) keys.push([-1.64 + width * (i + 0.5), -0.79 + r * 0.205, width / pitch])
  })
  const last = -0.79 + 5 * 0.205
  for (const [x, s] of [[-1.5, 1.1], [-1.22, 1.1], [-0.92, 1.25], [0.02, 6.6], [0.96, 1.25], [1.24, 1], [1.5, 1]]) keys.push([x, last, s])

  const cap = new THREE.InstancedMesh(
    new RoundedBoxGeometry(pitch - 0.032, 0.035, 0.172, 2, 0.014),
    new THREE.MeshStandardMaterial({ color: '#1c1728', roughness: 0.62 }),
    keys.length,
  )
  const m4 = new THREE.Matrix4()
  keys.forEach(([x, z, s], i) => {
    const sx = (s * pitch - 0.032) / (pitch - 0.032)
    m4.makeScale(sx, 1, 1).setPosition(x, top + 0.014, z)
    cap.setMatrixAt(i, m4)
  })
  root.add(cap)

  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, W * 0.78, 20), metal('#4b465a', 0.45))
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(0, top, -D / 2 + 0.03)
  root.add(hinge)

  // The lid pivots here; rotation.x = PI / 2 is shut, about -0.3 is open.
  const lid = new THREE.Group()
  lid.position.set(0, top + 0.02, -D / 2 + 0.03)
  root.add(lid)
  const H = 2.46
  const shell = shadowed(new THREE.Mesh(slab(W, H, 0.06, 0.16, 0.018), alu), false)
  shell.position.set(0, H / 2, 0)
  lid.add(shell)
  const face = new THREE.Mesh(panel(W - 0.04, H - 0.04, 0.14), glass())
  face.position.set(0, H / 2, 0.0315)
  lid.add(face)
  const sw = W - 0.2
  const sh = (sw * 9) / 16
  const screen = new THREE.Mesh(panel(sw, sh, 0.06), display())
  screen.position.set(0, H - sh / 2 - 0.11, 0.034)
  lid.add(screen)

  return { root, lid, screen }
}

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<path d="M88 58h85v362H73V73q0-15 15-15z"/>
<path d="M173 229c68 27 151 42 229-16 12-9 22-2 22 13v66c-74 41-166 62-251 25z"/>
<path d="M325 263c37-13 72-33 99-53v210H325z"/></svg>`

/** The Hire Target mark: a glazed ceramic bridge with a lacquered ball. */
export function buildLogo() {
  const root = new THREE.Group()
  const S = 0.0078
  const glaze = new THREE.MeshPhysicalMaterial({
    color: '#6f69ea', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08,
  })
  const art = new THREE.Group()
  for (const path of new SVGLoader().parse(LOGO).paths) {
    for (const shape of path.toShapes()) {
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: 92, bevelEnabled: true, bevelSize: 7, bevelOffset: -7, bevelThickness: 7, bevelSegments: 8, curveSegments: 40,
      })
      art.add(shadowed(new THREE.Mesh(g, glaze)))
    }
  }
  art.scale.set(S, -S, S)
  art.position.set(-250 * S, 420 * S, -46 * S)
  root.add(art)

  const ball = shadowed(new THREE.Mesh(
    new THREE.SphereGeometry(74 * S, 64, 48),
    new THREE.MeshPhysicalMaterial({ color: '#f0602f', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }),
  ))
  ball.position.set((361.5 - 250) * S, (420 - 125.5) * S, 0)
  root.add(ball)
  return { root, ball }
}

/** HITA, the coach: a soft-touch ball with eyes that follow the pointer. */
export function buildHita() {
  const R = 0.72
  const root = new THREE.Group()
  const head = new THREE.Group()
  head.position.y = R
  root.add(head)
  head.add(shadowed(new THREE.Mesh(
    new THREE.SphereGeometry(R, 64, 48),
    new THREE.MeshPhysicalMaterial({ color: '#8a85f2', roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3 }),
  )))

  const white = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.2, clearcoat: 1 })
  const black = new THREE.MeshPhysicalMaterial({ color: '#120c22', roughness: 0.12, clearcoat: 1 })
  const pupils = []
  for (const x of [-0.215, 0.215]) {
    const socket = new THREE.Group()
    socket.position.set(x, 0.12, Math.sqrt(R * R - x * x - 0.0144) - 0.02)
    socket.lookAt(x * 2, 0.2, 2)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 24), white)
    eye.scale.set(0.82, 1.12, 0.34)
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.066, 24, 16), black)
    pupil.scale.z = 0.4
    pupil.position.z = 0.04
    socket.add(eye, pupil)
    head.add(socket)
    pupils.push(pupil)
  }
  // The smile is drawn on the surface of the ball, so it never sinks in.
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => {
    const u = i / 7 - 1
    const x = u * 0.17
    const y = -0.2 + u * u * 0.075
    return new THREE.Vector3(x, y, Math.sqrt(R * R - x * x - y * y) + 0.004)
  }))
  const smile = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.019, 12), black)
  for (const i of [0, 14]) {
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), black)
    end.position.copy(curve.points[i])
    head.add(end)
  }
  head.add(smile)
  return { root, head, pupils }
}

/** Photographer's studio: dark room, large softboxes. Metals need both. */
export function buildStudio(renderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color('#77718a')
  const box = (color, power, w, h, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  box('#ffffff', 7, 9, 5, [0, 8, 2])
  box('#fff3ea', 6, 2.2, 9, [-8, 2, 3])
  box('#efeaff', 5, 1.6, 9, [8, 2, 1])
  box('#ffffff', 2.2, 12, 3, [0, 3, 10])
  box('#d9d2ff', 2.4, 10, 2, [0, 2, -9])
  box('#f1edff', 1.5, 16, 16, [0, -6, 0.01])
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(room, 0.02).texture
  pmrem.dispose()
  return env
}
