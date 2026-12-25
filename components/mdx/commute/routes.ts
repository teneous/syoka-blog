import type { Traffic } from './traffic'

// Road centrelines in the x/z ground plane. Each adjoining pair of Béziers
// has matching tangents so a car can follow the whole trip without jumping.
export type Point = [number, number]
export type Curve = [Point, Point, Point, Point]

const home: Point = [-8, 0]
const work: Point = [8, 0]
const north: Point = [-1.95, -3.64]
const south: Point = [1.95, 3.64]
export const roads: Curve[] = [
  [home, [-6.1, 0], [-6.65, -3.64], north],
  [north, [6.75, -3.64], [5.46, 0], work],
  [home, [-5.46, 0], [-6.75, 3.64], south],
  [south, [6.65, 3.64], [6.1, 0], work],
  [north, [0.34, -3.64], [-0.34, 3.64], south],
]

export const upper = [0, 1]
export const lower = [2, 3]
export const shortcut = [0, 4, 3]
export const rise = 0.78
export const width = 24
export const height = 12.5
export const deck = 0.24
export const isGravel = (index: number) => index === 1 || index === 2
// Shared by the painted surface and the wheels. Positive offsets are to
// the driver's right, regardless of the direction of a bend.
export const potholes = [
  { at: 0.2, side: -1 },
  { at: 0.35, side: 1 },
  { at: 0.5, side: -1 },
  { at: 0.65, side: 1 },
  { at: 0.8, side: -1 },
]

export function at(road: Curve, t: number): Point {
  const s = 1 - t
  const cubic = (k: number) =>
    s ** 3 * road[0][k] +
    3 * s * s * t * road[1][k] +
    3 * s * t * t * road[2][k] +
    t ** 3 * road[3][k]
  const x = cubic(0)
  const z = cubic(1)
  // Two shallow bends in the unpaved sections. Mirror the detour on the
  // lower route and keep the original tangents at both junctions.
  if (t <= 0 || t >= 1 || (road !== roads[1] && road !== roads[2])) return [x, z]
  const sign = road === roads[1] ? 1 : -1
  const u = sign === 1 ? t : 1 - t
  const a = Math.PI * u * (1.7 - 0.7 * u)
  const bend = sign * 0.41 * Math.sin(4 * a) * Math.sin(a) ** 2
  return [x - 0.52 * bend, z + bend]
}

// Sample by distance so a bend doesn't change the car's speed.
const samples = roads.map((road) => {
  const table = [0]
  let prev = road[0]
  for (let i = 1; i <= 128; i++) {
    const p = at(road, i / 128)
    table.push(table[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]))
    prev = p
  }
  return table
})

export const lengths = samples.map((table) => table[128])

export function position(index: number, distance: number) {
  const table = samples[index]
  let lo = 0,
    hi = 128
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1
    if (table[mid] < distance) lo = mid
    else hi = mid
  }
  const t = (lo + (distance - table[lo]) / (table[hi] - table[lo])) / 128
  const [x, z] = at(roads[index], t)
  const [x1, z1] = at(roads[index], t + 0.001)
  return { x, z, angle: Math.atan2(z1 - z, x1 - x), index, distance }
}

// The 26 minutes already include slowing down for the potholes. Moving
// time within this leg keeps both endpoints and the total commute exact.
function roadProgress(i: number, fraction: number) {
  if (!isGravel(i)) return fraction
  const drag = Math.sin(((fraction - 0.5) * 2 * Math.PI) / 0.15)
  return fraction - 0.008 * Math.sin(fraction * Math.PI) ** 2 * drag
}

export function project(x: number, z: number) {
  return [50 + (x / width) * 100, 50 + ((z * rise) / height) * 100]
}

// Equal gaps in departure time give shorter gaps in space on slower roads.
// The bridge takes the same two minutes even when the approaches back up.
export function drive(path: number[], phase: number, traffic: Traffic) {
  const { sharedMinutes, oldMinutes, shortcutMinutes } = traffic
  let elapsed = phase * (path.includes(4) ? shortcutMinutes : oldMinutes)
  for (const i of path) {
    const duration =
      i === 4
        ? shortcutMinutes - 2 * sharedMinutes
        : i === 0 || i === 3
          ? sharedMinutes
          : oldMinutes - sharedMinutes
    if (elapsed <= duration) return position(i, roadProgress(i, elapsed / duration) * lengths[i])
    elapsed -= duration
  }
  return position(3, lengths[3])
}

// Both commuters leave together. Pause briefly at the finish to show the tie.
export function compareRoutes(seconds: number, traffic: Traffic) {
  const { oldMinutes, sharedMinutes } = traffic
  const elapsed = ((seconds * 4) % (oldMinutes + 7)) - 2.5
  const phase = Math.min(1, Math.max(0, elapsed / oldMinutes))
  const caption =
    elapsed < 1.5
      ? '同时出发'
      : elapsed < sharedMinutes
        ? '黄车领先'
        : elapsed < oldMinutes - sharedMinutes
          ? '都得减速躲坑'
          : elapsed < oldMinutes
            ? '白车追上来了'
            : '同时到达'
  const shortcutPhase = Math.min(1, Math.max(0, elapsed / traffic.shortcutMinutes))
  return { phase, shortcutPhase, caption }
}
