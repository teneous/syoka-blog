// A single morning peak. Cars not using the A → B link split equally between the old routes.
export const cars = 2000
export const fixedMinutes = 26
export const linkMinutes = 2

export function commute(shortcutCars: number, wait = 0, demand = cars) {
  const perOldRoute = (demand - shortcutCars) / 2
  const sharedCars = perOldRoute + shortcutCars
  const sharedMinutes = sharedCars / 100
  const oldMinutes = sharedMinutes + fixedMinutes
  const shortcutMinutes = 2 * sharedMinutes + linkMinutes + wait
  const totalMinutes = 2 * perOldRoute * oldMinutes + shortcutCars * shortcutMinutes

  return {
    shortcutCars,
    perOldRoute,
    sharedCars,
    sharedMinutes,
    oldMinutes,
    shortcutMinutes,
    totalMinutes,
    average: totalMinutes / demand,
    wait,
  }
}

export type Traffic = ReturnType<typeof commute>

// The bridge direction experiment freezes the original traffic. Only
// the two roads reached from the bridge change, not their current costs.
export function viaBridge(reverse: boolean) {
  const approach = reverse ? fixedMinutes : commute(0).sharedMinutes
  return { approach, minutes: approach * 2 + linkMinutes }
}

// The article varies demand only within the range where crossing is a
// best response even if every other driver is already on the bridge.
export function compareDemand(demand: number) {
  const before = commute(0, 0, demand).average
  const after = commute(demand, 0, demand).average
  return { before, after, change: after - before }
}

// Constant arrival and service rates, starting with an empty queue.
// The area under the triangular queue is the sum of all waiting times.
export function gateQueue(arrivalMinutes: number) {
  const permits = 400
  const capacityPerMinute = 10
  const peak = Math.max(0, permits - capacityPerMinute * arrivalMinutes)
  const finish = Math.max(arrivalMinutes, permits / capacityPerMinute)
  const vehicleMinutes = (peak * finish) / 2
  return { peak, finish, vehicleMinutes, averageWait: vehicleMinutes / permits }
}

// With the two old routes balanced, valid splits move one car from each
// route at a time. Search the actual cost, including time spent at the gate.
export function bestFlow(wait: number) {
  let best = commute(0, wait)
  for (let flow = 2; flow <= cars; flow += 2) {
    const candidate = commute(flow, wait)
    if (candidate.totalMinutes < best.totalMinutes) best = candidate
  }
  return best.shortcutCars
}
