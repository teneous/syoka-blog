import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { deck, lengths, position, type Point } from './routes'

// Static scenery is instanced by shape, including the roof tiles, shutters and
// windows. The cars and the bridge are independent of these batches.
export function landscape(scene: THREE.Scene) {
  const cube = new THREE.BoxGeometry()
  const block = new RoundedBoxGeometry(1, 1, 1, 2, 0.09)
  const leaf = new THREE.DodecahedronGeometry(0.5, 1)
  const cone = new THREE.ConeGeometry(0.5, 1, 9)
  const disc = new THREE.CylinderGeometry(0.5, 0.5, 1, 32)
  const roof = new THREE.ExtrudeGeometry(
    new THREE.Shape([
      new THREE.Vector2(-0.5, 0),
      new THREE.Vector2(0.5, 0),
      new THREE.Vector2(0, 1),
    ]),
    { depth: 1, bevelEnabled: false }
  ).translate(0, 0, -0.5)
  const material = new THREE.MeshLambertMaterial()
  const batches = new Map<THREE.BufferGeometry, { matrix: THREE.Matrix4; color: string }[]>()
  const local = new THREE.Object3D()
  const frame = new THREE.Object3D()
  function origin(x = 0, z = 0, yaw = 0, scale = 1) {
    frame.position.set(x, 0, z)
    frame.rotation.y = yaw
    frame.scale.setScalar(scale)
    frame.updateMatrix()
  }
  function put(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    shape: THREE.BufferGeometry = cube,
    yaw = 0,
    roll = 0
  ) {
    local.position.set(x, y, z)
    local.scale.set(w, h, d)
    local.rotation.set(0, yaw, roll)
    local.updateMatrix()
    if (!batches.has(shape)) batches.set(shape, [])
    batches.get(shape)!.push({ matrix: frame.matrix.clone().multiply(local.matrix), color })
  }
  let seed = 830
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function coast(points: Point[], strata: [string, number, number][]) {
    const spline = new THREE.CatmullRomCurve3(
      points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      true
    )
    const outline = new THREE.Shape(spline.getPoints(128).map((p) => new THREE.Vector2(p.x, -p.z)))
    const geometry = new THREE.ExtrudeGeometry(outline, {
      depth: 0.18,
      bevelSize: 0.07,
      bevelThickness: 0.07,
      bevelSegments: 3,
    })
    for (const [color, y, scale] of strata) {
      const layer = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color }))
      layer.scale.set(scale, scale, 1)
      layer.position.y = y - 0.25
      layer.rotation.x = -Math.PI / 2
      layer.receiveShadow = true
      scene.add(layer)
    }
  }

  put('#79cdd6', 0, -0.66, 0, 30, 0.12, 21)
  coast(
    [
      [-11.53, -0.65],
      [-10.65, -3.48],
      [-7.64, -4.38],
      [-5.11, -5.96],
      [-2.5, -6.49],
      [1.77, -6.15],
      [4.9, -5.45],
      [7.32, -4.94],
      [10.68, -3.47],
      [11.56, -0.53],
      [10.97, 2.53],
      [7.22, 4.12],
      [5.04, 5.77],
      [1.85, 6.38],
      [-2.02, 6.08],
      [-5.95, 5.04],
      [-8.35, 4.04],
      [-10.72, 3.42],
    ],
    [
      ['#b7eeeb', -0.55, 1.036],
      ['#ffe1b0', -0.32, 1.013],
      ['#a2bf75', -0.13, 1],
      ['#c3d989', 0, 0.99],
    ]
  )
  // A sheltered lagoon with a shallow, pale margin.
  coast(
    [
      [-4.49, -0.24],
      [-3.14, -1.88],
      [-0.99, -2.17],
      [1.5, -2.05],
      [3.93, -1.56],
      [4.46, 0.28],
      [2.61, 1.98],
      [0.43, 2.14],
      [-2.07, 1.94],
      [-3.53, 1.18],
    ],
    [
      ['#efdfae', 0.013, 1.06],
      ['#9bdfd5', 0.026, 1],
      ['#55bfca', 0.037, 0.91],
    ]
  )
  for (let i = 0; i < 320; i++) {
    const lake = i < 46
    const x = (rand() - 0.5) * (lake ? 7.25 : 25)
    const z = (rand() - 0.5) * (lake ? 2.65 : 16)
    put(
      i % 4 ? '#a2e2e3' : '#ecfaf3',
      x,
      lake ? 0.046 : -0.592,
      z,
      0.1 + rand() * 0.49,
      0.008,
      0.017 + rand() * 0.031
    )
  }

  function tree(x: number, z: number, size: number) {
    origin(x, z, rand() * 6, size)
    put('#795044', 0, 0.23, 0, 0.11, 0.5, 0.11, disc)
    if (rand() < 0.33) {
      put('#267968', 0, 0.68, 0, 0.84, 0.96, 0.84, cone)
      put('#459961', 0, 1.08, 0, 0.63, 0.89, 0.63, cone)
    } else {
      const tones = ['#66ab47', '#77b848', '#88bb42', '#469859', '#f3b54e', '#5ba754']
      const color = tones[Math.floor(rand() * tones.length)]
      put(color, 0, 0.79, 0, 0.87, 1.02, 0.84, leaf)
      put(color, 0.23, 0.61, 0.12, 0.58, 0.59, 0.54, leaf)
      put(color, -0.22, 0.67, -0.17, 0.57, 0.69, 0.6, leaf)
    }
  }

  // Leave the inner edge of the roads open so the car stays visible through bends.
  for (const side of [-1, 1]) {
    for (const [x, z, size] of [
      [-10.75, -1.94, 0.98],
      [-10.15, -2.66, 0.72],
      [-9.24, -3.35, 0.82],
      [-8.6, -3.26, 0.56],
      [-7.48, -3.25, 1.13],
      [-6.97, -3.91, 0.84],
      [-6.38, -4.38, 0.86],
      [-5.93, -3.77, 0.73],
      [-5.38, -4.72, 0.81],
      [-4.71, -4.45, 0.47],
      [-3.94, -5.01, 0.83],
      [-3.23, -4.88, 0.46],
      [-2.67, -5.45, 0.53],
      [-1.8, -5.12, 0.9],
      [-0.98, -5.27, 0.59],
      [0.38, -5.52, 0.68],
      [2.17, -5.01, 0.58],
      [2.74, -4.64, 0.46],
      [4.44, -4.24, 0.89],
      [5.12, -4.04, 0.57],
      [6.06, -3.93, 0.89],
      [6.61, -3.34, 0.65],
      [7.08, -2.64, 1.02],
      [7.49, -2.2, 0.57],
      [9.61, -3.09, 0.88],
      [10.6, -1.92, 0.58],
      [10.95, -0.83, 0.76],
      [-5.18, -0.6, 0.61],
      [-4.5, -1.38, 0.43],
      [-4.18, -1.74, 0.43],
      [-2.55, -2.5, 0.34],
      [0.68, -5.12, 0.46],
      [1.48, -5.35, 0.57],
      [5.76, -3.49, 0.58],
      [6.31, -3.12, 0.48],
      [4.85, -0.37, 0.55],
    ])
      tree(side * x, side * z, size)
    origin()
    for (let i = 0; i < 38; i++) {
      const x = rand() * 11 - 5.5
      put(
        i % 3 ? '#8abc55' : '#71a850',
        x,
        0.08,
        side * (4.65 + 0.64 * rand() - 0.011 * x * x),
        0.17 + rand() * 0.24,
        0.18 + rand() * 0.16,
        0.21,
        leaf
      )
    }
    // Tiny docks on the two shores of the lake.
    for (let i = 0; i < 10; i++)
      put('#e1a86a', side * (3.25 + i * 0.105), 0.11, 0.07 * side, 0.095, 0.07, 0.4)
    for (const n of [-1, 1]) put('#81563c', 3.32 * side, 0.14, n * 0.21, 0.08, 0.23, 0.08, disc)
    for (const n of [-1, 1]) put('#9fb86a', side * 6.88, 0.017, n * 2.65, 0.61, 0.055, 0.49, leaf)
  }

  function cottage(x: number, z: number, yaw: number, size: number) {
    origin(x, z, yaw, size)
    put('#e7d3ac', 0, 0.052, 0, 1.8, 0.12, 1.59, block)
    put('#fff4d8', 0, 0.66, 0, 1.33, 1.12, 1.03, block)
    put('#ffe8ba', 0, 1.15, 0, 1.35, 0.66, 1.02, roof)
    put('#ce5838', 0, 1.17, 0, 1.66, 0.78, 1.3, roof)
    put('#fff1d6', 0, 1.18, 0.657, 1.31, 0.6, 0.022, roof)
    for (const s of [-1, 1]) {
      put('#f47845', s * 0.425, 1.56, 0, 1.22, 0.074, 1.38, cube, 0, -s * 0.75)
      put('#238884', s * 0.44, 0.79, 0.525, 0.26, 0.36, 0.046)
      put('#fff8d7', s * 0.44, 0.79, 0.557, 0.027, 0.36, 0.02)
      put('#bd7043', s * 0.44, 0.56, 0.562, 0.31, 0.055, 0.126)
      put('#407583', s * 0.67, 0.75, 0.036, 0.033, 0.5, 0.4)
      put('#fff3dc', s * 0.69, 0.76, 0.036, 0.035, 0.032, 0.41)
    }
    put('#965637', 0, 0.47, 0.53, 0.3, 0.72, 0.066)
    put('#eee7cd', 0, 0.17, 0.67, 0.44, 0.1, 0.24)
    put('#446273', 0, 1.41, 0.68, 0.19, 0.18, 0.03, block)
    put('#fff5e4', 0.44, 1.74, -0.25, 0.19, 0.71, 0.24)
    put('#ae5744', 0.44, 2.11, -0.25, 0.26, 0.11, 0.31)
    for (let i = 0; i < 6; i++) {
      put('#fffbde', -0.95, 0.25, i * 0.19 - 0.69, 0.055, 0.46, 0.117)
    }
    put('#fffbde', -0.95, 0.29, -0.22, 0.068, 0.063, 1.17)
  }
  cottage(-9.56, -0.24, 0.48, 1.19)
  cottage(-8.32, -2.08, 0.25, 0.74)
  cottage(-9.58, 1.86, 0.31, 0.79)

  function tower(x: number, z: number, yaw: number, size: number, floors: number) {
    origin(x, z, yaw, size)
    const h = floors * 0.46
    put('#d6dbbe', 0, 0.07, 0, 1.9, 0.14, 1.82, block)
    put('#40738c', 0, h * 0.5, 0, 1.34, h, 1.2, block)
    for (let i = 0; i < floors; i++) {
      put('#f1f4e9', 0, 0.46 * i + 0.026, 0, 1.47, 0.105, 1.32, block)
      for (const s of [-1, 0, 1]) {
        put(
          (i + s) % 4 ? '#72b3c6' : '#ffe6a0',
          s * 0.38,
          0.46 * i + 0.25,
          0.604,
          0.343,
          0.273,
          0.021
        )
        put('#679ab5', -0.676, 0.46 * i + 0.25, s * 0.352, 0.02, 0.26, 0.31)
      }
    }
    put('#fefcf2', 0, h, 0, 1.52, 0.16, 1.37, block)
    put('#92a9b0', 0, h + 0.086, 0, 1.2, 0.022, 1.05)
    put('#e2e6da', 0.22, h + 0.19, -0.12, 0.57, 0.22, 0.43, block)
    put('#809099', -0.41, h + 0.4, -0.2, 0.034, 0.72, 0.034)
    put('#f37744', -0.41, h + 0.78, -0.2, 0.073, 0.09, 0.073, disc)
  }
  tower(8.24, -1.54, 0.35, 0.86, 5)
  tower(9.74, -0.21, 0.38, 1.05, 6)
  tower(9.24, 1.56, 0.32, 0.85, 3)

  // Mark the two damaged sections in the same way, on opposite shores.
  const bollard = new THREE.CylinderGeometry(0.12, 0.5, 1, 10)
  const rock = new THREE.DodecahedronGeometry(0.5)
  for (const i of [1, 2]) {
    const side = i === 1 ? 1 : -1
    function roadside(t: number, offset: number) {
      const p = position(i, (i === 1 ? t : 1 - t) * lengths[i])
      const d = offset * side
      origin(p.x - d * Math.sin(p.angle), p.z + d * Math.cos(p.angle), -p.angle)
    }
    for (let n = 0; n < 70; n++) {
      roadside(0.12 + 0.73 * rand(), (n % 2 ? -1 : 1) * (0.53 + rand() * 0.3))
      const size = 0.055 + rand() * 0.16
      put(
        ['#805638', '#f3c891', '#94664b', '#bf8b5e'][n % 4],
        0,
        deck - 0.01,
        0,
        size * 1.2,
        size,
        size,
        rock,
        rand() * 6
      )
    }
    // Red-and-white sawhorse at the broken shoulder.
    roadside(0.235, -0.86)
    for (const s of [-1, 1]) {
      put('#49414a', 0.43 * s, 0.3, 0, 0.082, 0.6, 0.09)
      put('#49414a', 0.43 * s, 0.12, 0, 0.18, 0.18, 0.34)
    }
    for (let n = 0; n < 7; n++) {
      put(n % 2 ? '#fffce5' : '#ef4421', 0.18 * (n - 3), 0.54, 0, 0.185, 0.31, 0.16, cube, 0, -0.22)
    }
    for (const [t, edge] of [
      [0.16, 0.64],
      [0.38, 0.67],
      [0.59, -0.71],
      [0.69, -0.68],
      [0.79, -0.63],
    ]) {
      roadside(t, edge)
      put('#773c26', 0, deck, 0, 0.38, 0.085, 0.38)
      put('#ff571b', 0, deck + 0.24, 0, 0.32, 0.44, 0.32, bollard)
      put('#fff9ed', 0, deck + 0.25, 0, 0.22, 0.09, 0.22, disc)
    }
  }

  // The sailboats on the margins give the miniature a sense of scale.
  for (const [x, z, yaw] of [
    [-9.23, 5.57, 0.24],
    [7.53, -6.05, -0.28],
    [-10.38, -4.91, 0.15],
  ]) {
    origin(x, z, yaw)
    put('#fff8e7', 0, -0.54, 0, 1.14, 0.31, 0.49, leaf)
    put('#a7674c', 0, -0.02, 0, 0.036, 0.88, 0.036)
    put('#fffdf3', 0.176, -0.09, 0, 0.39, 0.78, 0.048, cone, 0, 0.35)
    put('#ff8463', -0.18, -0.16, 0, 0.32, 0.6, 0.062, cone, 0, -0.4)
  }

  for (const [shape, parts] of batches) {
    const batch = new THREE.InstancedMesh(shape, material, parts.length)
    parts.forEach(({ matrix, color }, i) => {
      batch.setMatrixAt(i, matrix)
      batch.setColorAt(i, new THREE.Color(color))
    })
    batch.receiveShadow = true
    batch.castShadow = true
    scene.add(batch)
  }
}
