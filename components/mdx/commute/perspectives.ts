// Sampling a child gives a class of size n exactly n entries.
export function classMeans(a: number) {
  const b = 50 - a
  return { b, byClass: (a + b) / 2, byChild: (a * a + b * b) / (a + b) }
}

// Keep each vertex's degree unchanged when rewiring the two triangles.
// A hop count is also the time at which the message reaches that node.
export function friendships(joined: boolean) {
  const edges = [
    [0, 1],
    [0, 2],
    [3, 5],
    [4, 5],
    ...(joined
      ? [
          [1, 3],
          [2, 4],
        ]
      : [
          [1, 2],
          [3, 4],
        ]),
  ]
  const hops = [0, Infinity, Infinity, Infinity, Infinity, Infinity]
  const queue = [0]
  for (const from of queue) {
    for (const [a, b] of edges) {
      if (from !== a && from !== b) continue
      const to = from === a ? b : a
      if (Number.isFinite(hops[to])) continue
      hops[to] = hops[from] + 1
      queue.push(to)
    }
  }
  return { edges, hops, reached: queue.length }
}

// Before day 1, window A also served 40 people. The control rule always
// corrects the *reported* deviation from 25, even if it is a day old.
export function windowCounts(delayed: boolean) {
  const counts = [40]
  for (let day = 0; day < 9; day++) {
    const report = counts[delayed ? Math.max(0, day - 1) : day]
    counts.push(counts[day] + (25 - report))
  }
  return counts
}

export const printJobs = [
  { name: '表格', minutes: 1 },
  { name: '讲义', minutes: 3 },
  { name: '海报', minutes: 8 },
]

// The print queue and the photo comparison have the very same six possible orders.
const orders = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
]

export const schedules = orders.map((order) => {
  let time = 0
  const finished = [0, 0, 0]
  for (const job of order) {
    time += printJobs[job].minutes
    finished[job] = time
  }
  return { order, finished, total: finished.reduce((sum, t) => sum + t, 0) }
})

export function shortestSchedule(deadline: number) {
  return schedules
    .filter((s) => s.finished[2] <= deadline)
    .reduce((best, s) => (s.total < best.total ? s : best))
}

// Each choice eliminates precisely the rankings in which the other photo wins.
// If the same photo wins twice, the runners-up still need to be compared.
export function photoRound(choices: number[]) {
  let possible = orders
  let pair = [0, 1]
  for (const pick of choices) {
    const other = pair[0] === pick ? pair[1] : pair[0]
    possible = possible.filter((order) => order.indexOf(pick) < order.indexOf(other))
    pair = possible.length === 3 ? [pick, 2] : possible[0].slice(1)
  }
  return { pair, possible }
}
