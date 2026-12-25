import assert from 'node:assert/strict'
import test from 'node:test'
import {
  compareRoutes,
  drive,
  isGravel,
  lengths,
  lower,
  position,
  potholes,
  shortcut,
  upper,
} from '../components/mdx/commute/routes.ts'
import { commute } from '../components/mdx/commute/traffic.ts'

test('each old route needs ten minutes of asphalt and 26 of gravel in reverse order', () => {
  const t = commute(0)
  const surfaces = (route) =>
    Array.from({ length: 36 }, (_, i) => isGravel(drive(route, (i + 0.5) / 36, t).index))
  const expected = [...Array(10).fill(false), ...Array(26).fill(true)]
  assert.deepEqual(surfaces(upper), expected)
  assert.deepEqual(surfaces(lower), expected.reverse())
  assert(!shortcut.some(isGravel))

  const at = (seconds) => compareRoutes(seconds, t)
  assert.equal(at(0).phase, 0)
  assert.equal(at(2).caption, '黄车领先')
  assert.equal(at(5).caption, '都得减速躲坑')
  assert.equal(at(8).caption, '白车追上来了')
  assert.equal(at(10).phase, 1)
  assert.equal(at(10).caption, '同时到达')
  assert.equal(at(10.75).phase, 0)
})

test('the gravel lane slows cars at each painted hole and never sends them backwards', () => {
  const t = commute(0)
  const location = (u) => drive(lower, (u * 26) / 36, t).distance
  for (const hole of potholes) {
    assert(Math.abs(location(hole.at) - hole.at * lengths[2]) < 1e-6)
    const slow = location(hole.at + 0.01) - location(hole.at - 0.01)
    assert(slow < lengths[2] * 0.02)
  }
  for (let i = 1; i < 1000; i++) {
    assert(location(i / 1000) > location((i - 1) / 1000))
  }
})

test('only the yellow car takes the bridge on the second trip, arriving 14 minutes earlier', () => {
  const t = commute(0)
  const whenYellowArrives = compareRoutes((22 + 2.5) / 4, t)
  assert.equal(whenYellowArrives.shortcutPhase, 1)
  assert.equal(Math.round((1 - whenYellowArrives.phase) * t.oldMinutes), 14)
  const whenWhiteArrives = compareRoutes((36 + 2.5) / 4, t)
  assert.equal(whenWhiteArrives.shortcutPhase, 1)
  assert.equal(whenWhiteArrives.phase, 1)
})

test('all trips continuously connect home and the office, including both ends of the bridge', () => {
  for (const path of [upper, lower, shortcut]) {
    const start = drive(path, 0, commute(400))
    const end = drive(path, 1, commute(400))
    assert.deepEqual([start.x, start.z], [-8, 0])
    assert(Math.hypot(end.x - 8, end.z) < 1e-6)
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1]
      const before = position(prev, lengths[prev])
      const after = position(path[i], 0)
      assert(Math.hypot(before.x - after.x, before.z - after.z) < 1e-6)
      assert(Math.abs(before.angle - after.angle) < 0.01)
    }
  }
})

test('a car moving by distance never jumps at a bend', () => {
  for (const [index, length] of lengths.entries()) {
    let prev = position(index, 0)
    for (let d = 0.1; d < length; d += 0.1) {
      const p = position(index, d)
      assert(Math.abs(Math.hypot(p.x - prev.x, p.z - prev.z) - 0.1) < 0.002)
      prev = p
    }
  }
})

test('the animation spends 2 minutes on the bridge, while each approach grows from 10 to 20', () => {
  const atTime = (flow, minute) => {
    const t = commute(flow)
    return drive(shortcut, minute / t.shortcutMinutes, t)
  }
  const near = (point, target) => assert(Math.hypot(point.x - target.x, point.z - target.z) < 1e-6)
  for (const [flow, approach] of [
    [0, 10],
    [400, 12],
    [2000, 20],
  ]) {
    near(atTime(flow, approach), position(4, 0))
    near(atTime(flow, approach + 1), position(4, lengths[4] / 2))
    near(atTime(flow, approach + 2), position(3, 0))
    near(atTime(flow, 2 * approach + 2), position(3, lengths[3]))
  }
  near(atTime(0, 5), atTime(2000, 10))
  near(atTime(0, 17), atTime(2000, 32))
})
