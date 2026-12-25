import assert from 'node:assert/strict'
import test from 'node:test'
import {
  bestFlow,
  cars,
  commute,
  compareDemand,
  gateQueue,
  viaBridge,
} from '../components/mdx/commute/traffic.ts'

test('the area under the gate queue matches a minute-by-minute flow balance', () => {
  assert.deepEqual(gateQueue(10), { peak: 300, finish: 40, vehicleMinutes: 6000, averageWait: 15 })
  for (let spread = 10; spread <= 60; spread += 10) {
    const profile = gateQueue(spread)
    let queue = 0
    let total = 0
    let peak = 0
    for (let minute = 0; minute < 60; minute++) {
      const arrivals = minute < spread ? 400 / spread : 0
      const next = Math.max(0, queue + arrivals - 10)
      total += (queue + next) / 2
      peak = Math.max(peak, next)
      queue = next
    }
    assert(Math.abs(total - profile.vehicleMinutes) < 1e-7)
    assert(Math.abs(peak - profile.peak) < 1e-7)
    assert.equal(profile.peak === 0, spread >= 40)
  }
})

test('reversing the single directed edge connects the two gravel roads instead of the paved roads', () => {
  assert.deepEqual(viaBridge(false), { approach: 10, minutes: 22 })
  assert.deepEqual(viaBridge(true), { approach: 26, minutes: 54 })
})

test('with the same roads, the effect on an entire commute reverses at 1,600 drivers', () => {
  assert.deepEqual(compareDemand(1200), { before: 32, after: 26, change: -6 })
  assert.deepEqual(compareDemand(1600), { before: 34, after: 34, change: 0 })
  assert.deepEqual(compareDemand(2000), { before: 36, after: 42, change: 6 })
  for (let n = 1200; n <= 2200; n += 100) {
    const { after, change } = compareDemand(n)
    assert(after < commute(n, 0, n).oldMinutes)
    assert.equal(change, (3 * n) / 200 - 24)
  }
})

test('the cost derivation and the two groups affected by an extra 200 permits match the simulation', () => {
  for (let x = 0; x <= cars; x += 2) {
    const t = commute(x)
    assert(Math.abs(t.totalMinutes - (71200 + (x - 400) ** 2 / 200)) < 1e-7)
  }
  const a = commute(400)
  const b = commute(600)
  assert.equal(b.totalMinutes - a.totalMinutes, 400 * 2 + 1400 - 200 * 10)
  assert.equal((commute(0).average - a.average).toFixed(1), '0.4')
  assert.equal(5 * commute(0).average - (a.shortcutMinutes + 4 * a.oldMinutes), 2)
})

test('the first estimate holds traffic fixed, but both bottlenecks fill when everyone switches', () => {
  const before = commute(0)
  assert.equal(before.average, 36)
  assert.equal(before.shortcutMinutes, 22)
  const after = commute(cars)
  assert.equal(after.sharedCars, 2000)
  assert.equal(after.average, 42)
  assert.equal(after.oldMinutes, 46)
  assert.equal(after.totalMinutes - before.totalMinutes, 12000)
})

test('every slider position conserves cars and matches the road-by-road cost', () => {
  for (let x = 0; x <= cars; x += 200) {
    const t = commute(x)
    assert.equal(2 * t.perOldRoute + x, cars)
    assert.equal(t.totalMinutes, 2 * (t.sharedCars ** 2 / 100 + t.perOldRoute * 26) + x * 2)
  }
})

test('400 shortcut permits minimize time even allowing asymmetric splits', () => {
  const best = commute(400)
  assert.equal(best.average, 35.6)
  assert.equal(best.shortcutMinutes, 26)
  assert.equal(best.oldMinutes, 38)
  for (let north = 0; north <= cars; north++) {
    for (let south = 0; south <= cars - north; south++) {
      const shortcut = cars - north - south
      const cost =
        (north + shortcut) ** 2 / 100 +
        (south + shortcut) ** 2 / 100 +
        (north + south) * 26 +
        shortcut * 2
      if (cost < best.totalMinutes) assert.fail(`Faster split found at ${north}, ${south}`)
    }
  }
})

test('double allocation or two extra minutes per permit each erase the 800-minute gain', () => {
  const baseline = commute(0).totalMinutes
  assert.equal(baseline - commute(400).totalMinutes, 800)
  assert.equal(commute(800).totalMinutes, baseline)
  assert.equal(commute(400, 2).totalMinutes, baseline)
  assert.equal(commute(400, 3).average, 36.2)
})

test('optimal capacity falls as verification gets slower, including no permits at all', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(bestFlow), [400, 300, 200, 100, 0, 0])
  assert.equal(commute(bestFlow(2), 2).average, 35.9)
})
