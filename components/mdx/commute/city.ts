import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { gravelTexture } from './gravel'
import { landscape } from './landscape'
import {
  compareRoutes,
  deck,
  drive,
  height,
  isGravel,
  lengths,
  lower,
  position,
  potholes,
  project,
  rise,
  shortcut,
  upper,
  width,
} from './routes'
import { cars, commute, type Traffic } from './traffic'

export type Shot = { step: number; traffic: Traffic; paused: boolean; still: boolean }
const asphalt = '#697481'
const blue = new THREE.Color('#2462bb')
const jam = new THREE.Color('#ec502d')
const cream = '#fff9e9'
const slices = 100
const lift = 0.04

function makeRoad(scene: THREE.Scene, index: number, gravel: THREE.Texture) {
  const bridge = index === 4
  const rough = isGravel(index)
  const group = new THREE.Group()
  scene.add(group)
  const length = lengths[index]
  const strips: THREE.Mesh[] = []
  // A ribbon follows the normal to the centreline, even around tight bends.
  function strip(
    color: string,
    y: number,
    w: number,
    offset = 0,
    texture: THREE.Texture | null = null
  ) {
    const vertices: number[] = [],
      uv: number[] = [],
      faces: number[] = []
    for (let i = 0; i <= slices; i++) {
      const t = i / slices
      const p = position(index, t * length)
      for (const side of [-1, 1]) {
        const shoulder = rough
          ? Math.sin(Math.PI * t) *
            (0.12 + 0.036 * Math.sin(i * 3.51 + side) + 0.05 * Math.cos(i * 1.72))
          : 0
        const edge = offset + side * (w / 2 + shoulder)
        vertices.push(p.x - Math.sin(p.angle) * edge, y, p.z + Math.cos(p.angle) * edge)
        if (texture) uv.push(t, side === 1 ? 0 : 1)
      }
      const a = i * 2
      if (i) faces.push(a - 2, a - 1, a, a - 1, a + 1, a)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    if (texture) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, map: texture }))
    mesh.receiveShadow = true
    strips.push(mesh)
    group.add(mesh)
    return mesh
  }

  if (rough) {
    strip('#a56740', deck - 0.085, 1.48)
    strip('#e8b878', deck - 0.022, 1.38)
    strip('#ffffff', deck, 1.26, 0, gravel)
    return null
  }
  strip('#7c8994', deck - 0.09, 1.32)
  strip(cream, deck - 0.025, 1.24)
  const surface = strip(asphalt, deck, 1.14)
  for (const side of [-1, 1]) strip('#c4e3ff', deck + 0.008, 0.037, side * 0.47)
  // Chevrons mark the smooth sections, whichever way the cars go.
  const arrows = new THREE.Group()
  const paint = new THREE.MeshBasicMaterial({ color: '#dff5ff' })
  const chevron = new THREE.ShapeGeometry(
    new THREE.Shape(
      [
        [-0.18, 0.24],
        [0, 0.24],
        [0.2, 0],
        [0, -0.24],
        [-0.18, -0.24],
        [0.02, 0],
      ].map(([x, y]) => new THREE.Vector2(x, y))
    )
  ).rotateX(-Math.PI / 2)
  for (const t of bridge ? [0.5] : [0.31, 0.37, 0.68, 0.74]) {
    const p = position(index, t * length)
    const arrow = new THREE.Mesh(chevron, paint)
    arrow.position.set(p.x, deck + 0.013, p.z)
    arrow.rotation.y = -p.angle
    arrows.add(arrow)
  }
  group.add(arrows)
  const towers = new THREE.Group()
  group.add(towers)

  const steel = new THREE.MeshLambertMaterial({ color: cream })
  const support = new THREE.MeshLambertMaterial({ color: '#889198' })
  const box = new THREE.BoxGeometry()
  const beams = new THREE.InstancedMesh(box, support, slices / 2 + 1)
  const beam = new THREE.Object3D()
  for (let i = 0; i <= slices; i += 2) {
    const p = position(index, (i * length) / slices)
    beam.position.set(p.x, 0.085, p.z)
    beam.scale.set((length / slices) * 2.15, 0.266, 1.26)
    beam.rotation.y = -p.angle
    beam.updateMatrix()
    beams.setMatrixAt(i / 2, beam.matrix)
  }
  beams.receiveShadow = true
  beams.castShadow = true
  group.add(beams)

  if (bridge) {
    const wire = new THREE.CylinderGeometry(1, 1, 1, 6)
    function segment(from: THREE.Vector3, to: THREE.Vector3, r: number) {
      const cable = new THREE.Mesh(wire, steel)
      cable.position.lerpVectors(from, to, 0.5)
      cable.scale.set(r, from.distanceTo(to), r)
      cable.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        to.clone().sub(from).normalize()
      )
      towers.add(cable)
    }
    for (const s of [-1, 1]) {
      const anchor = (t: number, h: number) => {
        const p = position(index, t * length)
        return new THREE.Vector3(
          p.x - s * 0.605 * Math.sin(p.angle),
          deck + h,
          p.z + s * 0.605 * Math.cos(p.angle)
        )
      }
      for (const t of [0.31, 0.69]) {
        const tip = anchor(t, 1.28)
        segment(anchor(t, -0.18), tip, 0.063)
        for (const step of [-2, -1, 1, 2]) {
          segment(tip, anchor(t + 0.078 * step, 0.12), 0.015)
        }
      }
    }
  }

  return (active: boolean, congestion: number, reveal: number) => {
    group.visible = reveal > 0
    if (!group.visible) return
    group.position.y = active ? lift : bridge ? -lift : 0
    arrows.visible = active && reveal === 1
    if (active) surface.material.color.copy(blue).lerp(jam, congestion)
    else surface.material.color.set(asphalt)
    if (bridge) {
      const end = Math.round(slices * reveal)
      for (const strip of strips) {
        strip.geometry.setDrawRange(0, Math.round((strip.geometry.index!.count / 3) * reveal) * 3)
      }
      towers.scale.y = Math.max(0.001, (reveal - 0.62) / 0.38)
      towers.visible = reveal > 0.62
      beams.count = Math.floor(end / 2) + 1
    }
  }
}

function addTerminals(scene: THREE.Scene) {
  const disc = new THREE.CylinderGeometry(1, 1, 1, 48)
  for (const x of [-8, 8]) {
    for (const [radius, y, color] of [
      [0.74, deck + lift + 0.015, cream],
      [0.65, deck + lift + 0.023, '#34516f'],
      [0.29, deck + lift + 0.026, cream],
    ] as const) {
      const ring = new THREE.Mesh(disc, new THREE.MeshLambertMaterial({ color }))
      ring.position.set(x, y / 2, 0)
      ring.scale.set(radius, y, radius)
      scene.add(ring)
    }
  }
}

function makeCars(scene: THREE.Scene) {
  const round = new RoundedBoxGeometry(1, 1, 1, 2, 0.16)
  const box = new THREE.BoxGeometry()
  const wheel = new THREE.CylinderGeometry(0.5, 0.5, 1, 12).rotateX(Math.PI / 2)
  const paint = new THREE.MeshLambertMaterial()
  const dust = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.5),
    new THREE.MeshLambertMaterial({
      color: '#ffe3ad',
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
    16
  )
  dust.frustumCulled = false
  dust.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  scene.add(dust)
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.597, 0.653, 48),
    new THREE.MeshBasicMaterial({ color: cream })
  )
  halo.rotation.x = -Math.PI * 0.5
  scene.add(halo)
  const body = [
    [round, 0, 0.1, 0, 0.69, 0.12, 0.38, '#293747'],
    [round, 0, 0.186, 0, 0.73, 0.17, 0.386, ''],
    [round, -0.035, 0.277, 0, 0.462, 0.158, 0.352, '#254258'],
    [round, -0.052, 0.364, 0, 0.306, 0.05, 0.342, ''],
    [box, 0.342, 0.191, 0, 0.058, 0.064, 0.313, '#fff4bc'],
    [box, -0.36, 0.191, 0, 0.044, 0.062, 0.314, '#ff4835'],
    [wheel, 0.216, 0.09, 0, 0.164, 0.41, 0.164, '#1e293a'],
    [wheel, -0.21, 0.09, 0, 0.164, 0.41, 0.164, '#1e293a'],
  ] as const
  const fleets = body.map(([geometry, , , , , , , color]) => {
    const batch = new THREE.InstancedMesh(geometry, paint, 48)
    batch.frustumCulled = false
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    for (let i = 0; i < 48; i++) {
      const tint = i === 0 ? '#ffbe08' : ['#9bd4dc', '#ffffff', '#fff7e0', '#cdd7e4'][i % 4]
      batch.setColorAt(i, new THREE.Color(color || tint))
    }
    scene.add(batch)
    return batch
  })
  const transform = new THREE.Object3D()
  const part = new THREE.Object3D()
  const matrix = new THREE.Matrix4()
  let n = 0
  function car(p: ReturnType<typeof drive>, offset: number, featured = false) {
    const rough = isGravel(p.index)
    let steer = 0,
      liftWheel = 0,
      pitch = 0
    if (rough) {
      for (const hole of potholes) {
        const delta = p.distance - hole.at * lengths[p.index]
        if (Math.abs(delta) >= 0.78) continue
        const a = (Math.PI * delta) / 0.78
        offset -= hole.side * 0.098 * (1 + Math.cos(a))
        steer = hole.side * 0.35 * Math.sin(a)
        liftWheel = 0.05 * (1 + Math.cos(a))
        pitch = (-0.13 * Math.sin(a * 2) * (1 + Math.cos(a))) / 2
      }
    }
    const x = p.x - Math.sin(p.angle) * offset,
      z = p.z + Math.cos(p.angle) * offset
    transform.position.set(x, deck + lift + 0.028 + liftWheel, z)
    transform.rotation.set(0, -p.angle - steer, pitch, 'YXZ')
    transform.scale.setScalar(featured ? 1.45 : 0.97)
    transform.updateMatrix()
    body.forEach(([, x, y, z, w, h, d], i) => {
      part.position.set(x, y, z)
      part.scale.set(w, h, d)
      part.updateMatrix()
      matrix.multiplyMatrices(transform.matrix, part.matrix)
      fleets[i].setMatrixAt(n, matrix)
    })
    if (n === 0) halo.position.set(x, deck + lift + 0.04, z)
    if (rough && featured && p.distance > 1 && p.distance < lengths[p.index] - 0.65) {
      // Dust trails sit on the previous section of the curve, never on the asphalt.
      for (let i = 0; i < 5; i++) {
        const age = (p.distance * 1.32 + i * 0.2) % 1
        const behind = position(p.index, Math.max(0, p.distance - 0.45 - 0.91 * age))
        const spread = (i % 2 ? 1 : -1) * (0.1 + 0.18 * age)
        part.position.set(
          behind.x - spread * Math.sin(behind.angle),
          deck + 0.12 + age * 0.19,
          behind.z + spread * Math.cos(behind.angle)
        )
        part.scale.setScalar(0.29 * (1 - age))
        part.updateMatrix()
        dust.setMatrixAt(dust.count++, part.matrix)
      }
    }
    n++
  }
  return (t: Traffic, step: number, progress: number, oldProgress: number) => {
    n = 0
    dust.count = 0
    halo.visible = step !== 0
    const crossing = step > 0 && (step !== 3 || t.shortcutCars > 0)
    const path = crossing ? shortcut : upper
    const driver = drive(path, progress, t)
    // At the two common endpoints, park side by side instead of overlapping.
    const gap =
      step < 2
        ? 0.45 *
          (1 - THREE.MathUtils.smoothstep(Math.min(oldProgress, 1 - oldProgress), 0.015, 0.08))
        : 0
    car(driver, 0.09 - gap, true)
    function convoy(route: number[], phase: number, offset: number) {
      // Add cars into fixed slots so cars already in the queue keep their places.
      const express = route === shortcut
      const slots = express ? 19 : 8
      const count = Math.round((slots * (express ? t.shortcutCars : t.perOldRoute * 2)) / cars)
      for (let i = route === path ? 1 : 0; i < count; i++) {
        const f = (phase + (i * (express ? 7 : 3)) / slots) % 1
        if (f < 0.027 || f > 0.973) continue
        const p = drive(route, f, t)
        if (Math.hypot(p.x - halo.position.x, p.z - halo.position.z) < 1.14) continue
        car(p, offset)
      }
    }
    if (step < 2) {
      car(drive(lower, oldProgress, t), 0.09 + gap, true)
    } else {
      const split = crossing && t.perOldRoute && t.shortcutCars
      convoy(upper, crossing ? oldProgress + 0.07 : progress, split ? -0.21 : 0.08)
      convoy(lower, oldProgress + 0.23, split ? -0.21 : 0.08)
      if (crossing) convoy(shortcut, progress, split ? 0.23 : 0.08)
    }
    dust.instanceMatrix.needsUpdate = true
    fleets.forEach((batch) => {
      batch.count = n
      batch.instanceMatrix.needsUpdate = true
    })
    return project(halo.position.x, halo.position.z)
  }
}

export function createCity(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  marker: HTMLElement,
  caption: HTMLElement
) {
  const renderer = new THREE.WebGLRenderer({ canvas, context })
  renderer.setClearColor('#9cdee3')
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(
    -width / 2,
    width / 2,
    height / 2,
    -height / 2,
    0.1,
    80
  )
  camera.position.set(0, deck + 20 * rise, 20 * Math.sqrt(1 - rise * rise))
  camera.lookAt(0, deck, 0)

  const sun = new THREE.DirectionalLight('#fff0d5', 2.27)
  sun.position.set(-8, 14, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -13,
    right: 13,
    top: 11,
    bottom: -11,
    near: 0.5,
    far: 40,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.00028
  scene.add(sun, new THREE.HemisphereLight('#fffaff', '#b7cce2', 1.85))
  landscape(scene)
  const gravel = gravelTexture()
  const streets = lengths.map((_, i) => makeRoad(scene, i, gravel))
  addTerminals(scene)
  const move = makeCars(scene)
  let frame = 0,
    last = 0,
    oldProgress = 0,
    comparisonTime = 0,
    progress = 0.21,
    opening = 0
  let visible = false
  let state: Shot = { step: 0, traffic: commute(0), paused: true, still: true }

  function paintRoads() {
    const { step, traffic } = state
    const cross = step > 0 && (step !== 3 || traffic.shortcutCars > 0)
    const active = cross ? shortcut : [0, 3]
    const red = Math.max(0, (traffic.shortcutCars - 600) / (cars - 600))
    streets.forEach((draw, i) =>
      draw?.(active.includes(i), i === 4 ? 0 : red, i === 4 ? opening : 1)
    )
  }
  function draw(dt = 0) {
    const { traffic, step } = state
    if (step && opening < 1) {
      opening = Math.min(1, opening + dt / 0.65)
      paintRoads()
      if (opening === 1) renderer.shadowMap.needsUpdate = true
    }
    if (step < 2) {
      comparisonTime += dt
      const comparison = compareRoutes(comparisonTime, traffic)
      oldProgress = comparison.phase
      progress = step === 1 ? comparison.shortcutPhase : oldProgress
      if (caption.textContent !== comparison.caption) caption.textContent = comparison.caption
    } else {
      oldProgress = (oldProgress + (dt * 4) / traffic.oldMinutes) % 1
      const duration =
        step === 3 && !traffic.shortcutCars ? traffic.oldMinutes : traffic.shortcutMinutes
      progress = (progress + (dt * 4) / duration) % 1
    }
    const [x, y] = move(traffic, step, progress, oldProgress)
    renderer.render(scene, camera)
    if (!step) return
    marker.dataset.arrived = String(step === 1 && progress === 1)
    // Keep the callout on the inside of the road. Swing it past the left side
    // of the bridge instead of flipping it across the car at the midpoint.
    const crossing = step === 1 || step === 2 || traffic.shortcutCars > 0
    const turn =
      !crossing || progress < 0.35 ? 0 : progress > 0.65 ? 1 : THREE.MathUtils.smoothstep(y, 30, 69)
    const start = 1 - THREE.MathUtils.smoothstep(x, 17, 30)
    const end = THREE.MathUtils.smoothstep(x, 70, 83)
    const angle = turn * Math.PI + ((crossing ? -end : end) - start) * 0.7
    marker.style.setProperty('--angle', `${angle}rad`)
    marker.style.transform = `translate3d(${(x * canvas.clientWidth) / 100}px,${((y - 1.5) * canvas.clientHeight) / 100}px,0)`
  }
  function tick(now: number) {
    if (now - last >= 1000 / 30 - 1) {
      draw(Math.min(now - last, 100) / 1000)
      last = now
    }
    frame = requestAnimationFrame(tick)
  }
  function play() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    draw()
    if (!state.paused) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    play()
  })
  const resize = new ResizeObserver(() => {
    if (!canvas.clientWidth) return
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    play()
  })
  paintRoads()
  observer.observe(canvas)
  resize.observe(canvas)
  document.addEventListener('visibilitychange', play)

  return {
    update(next: Shot) {
      if (state.step !== next.step) {
        if (!(state.step === 1 && next.step === 2)) {
          progress = next.paused || next.still ? 0.185 : 0.025
        }
        if (!next.step) opening = 0
        if (next.step < 2) comparisonTime = 0
        renderer.shadowMap.needsUpdate = true
      }
      if (next.step < 2 && next.paused && comparisonTime === 0) comparisonTime = 2.35
      if (next.step && opening < 1 && (next.paused || next.still)) {
        opening = 1
        renderer.shadowMap.needsUpdate = true
      }
      state = next
      paintRoads()
      play()
    },
    dispose() {
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', play)
      cancelAnimationFrame(frame)
      const resources = new Set<THREE.BufferGeometry | THREE.Material>()
      scene.traverse((node) => {
        if (node instanceof THREE.InstancedMesh) node.dispose()
        if (node instanceof THREE.Mesh) {
          resources.add(node.geometry)
          resources.add(node.material)
        }
      })
      resources.forEach((r) => r.dispose())
      gravel.dispose()
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
export type City = ReturnType<typeof createCity>
