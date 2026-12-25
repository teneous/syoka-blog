import assert from 'node:assert/strict'
import test from 'node:test'
import {
  classMeans,
  friendships,
  printJobs,
  photoRound,
  schedules,
  shortestSchedule,
  windowCounts,
} from '../components/mdx/commute/perspectives.ts'

test('class size experienced by a student exceeds the class mean by variance / mean', () => {
  assert.deepEqual(classMeans(10), { b: 40, byClass: 25, byChild: 34 })
  for (let n = 5; n <= 45; n += 5) {
    const { b, byClass, byChild } = classMeans(n)
    assert.equal(n + b, 50)
    assert.equal(byChild - byClass, (n - 25) ** 2 / 25)
  }
})

test('rewiring preserves every degree, but changes reachability', () => {
  for (const joined of [false, true]) {
    const { edges, hops, reached } = friendships(joined)
    for (let i = 0; i < 6; i++) assert.equal(edges.filter((edge) => edge.includes(i)).length, 2)
    assert.equal(reached, joined ? 6 : 3)
    assert.deepEqual(hops, joined ? [0, 1, 1, 2, 2, 3] : [0, 1, 1, Infinity, Infinity, Infinity])
  }
})

test('a stale report causes a six-day cycle even with an unchanged correction rule', () => {
  assert.deepEqual(windowCounts(false), [40, 25, 25, 25, 25, 25, 25, 25, 25, 25])
  assert.deepEqual(windowCounts(true), [40, 25, 10, 10, 25, 40, 40, 25, 10, 10])
})

test('a deadline changes the optimal print order without changing the total work', () => {
  assert.equal(new Set(schedules.map((s) => s.order.join())).size, 6)
  for (const s of schedules) {
    assert.deepEqual([...s.order].sort(), [0, 1, 2])
    assert.equal(Math.max(...s.finished), 12)
    assert.equal(
      s.total,
      s.order.reduce((sum, job, i) => sum + printJobs[job].minutes * (3 - i), 0)
    )
  }
  assert.deepEqual(shortestSchedule(12), { order: [0, 1, 2], finished: [1, 4, 12], total: 17 })
  assert.deepEqual(shortestSchedule(9), { order: [0, 2, 1], finished: [1, 12, 9], total: 22 })
})

test('all six preferences are recovered, with two comparisons for a chain and three otherwise', () => {
  const leaves = []
  function choose(prefix) {
    const { pair, possible } = photoRound(prefix)
    if (possible.length === 1) {
      assert.equal(prefix.length, prefix[1] === 2 ? 2 : 3)
      assert.equal(possible[0][0], prefix[1])
      leaves.push(possible[0].join(''))
      return
    }
    assert.equal(possible.length, [6, 3, 2][prefix.length])
    assert.notEqual(pair[0], pair[1])
    pair.forEach((id) => choose([...prefix, id]))
  }
  choose([])
  assert.deepEqual(leaves.sort(), ['012', '021', '102', '120', '201', '210'])
})
