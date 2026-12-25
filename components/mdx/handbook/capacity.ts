// Office planning example. Rates are in Mb/s except for individual switch links (Gb/s).
// The survey floor, desk count and provisioned line are independent of headcount.
export const inputs = [
  ['staff', '办公室人数', 'People', 200, 1],
  ['busy', '忙时活跃率 (%)', 'Active at peak (%)', 80, 1, 100, 0.1],
  ['meet', '同时视频人数', 'Video participants', 40, 0],
  ['goal', '出口目标利用率 (%)', 'Target WAN use (%)', 70, 1, 100, 0.1],
  ['desks', '有线工位口数', 'Wired desks', 120, 0],
  ['poe', '其他 PoE 设备数', 'Other PoE devices', 16, 0],
  ['extra', '其他有线设备数', 'Other wired devices', 8, 0],
  ['growth', '端口和供电预留 (%)', 'Port and power reserve (%)', 20, 0, 500, 0.1],
  ['videoD', '人均视频下行', 'Video down per user', 4, 0, 1e5, 0.01],
  ['videoU', '人均视频上行', 'Video up per user', 3, 0, 1e5, 0.01],
  ['webD', '普通人均下行', 'Office down per user', 0.8, 0, 1e5, 0.01],
  ['webU', '普通人均上行', 'Office up per user', 0.25, 0, 1e5, 0.01],
  ['bgD', '后台总下行', 'Background down', 80, 0, 1e6, 0.01],
  ['bgU', '后台总上行', 'Background up', 40, 0, 1e6, 0.01],
  ['wanD', '线路可用下行', 'Line down', 500, 0, 1e6, 0.01],
  ['wanU', '线路可用上行', 'Line up', 100, 0, 1e6, 0.01],
  ['factor', '人均无线设备数', 'Wi-Fi devices per user', 1.5, 0, 100, 0.01],
  ['perAP', '单 AP 目标设备数', 'Devices per AP', 25, 1],
  ['survey', '现场勘测 AP 下限', 'Survey minimum APs', 12, 0],
  ['apW', '每个 AP 预算 (W)', 'Power per AP (W)', 25, 0, 1e4, 0.1],
  ['otherW', '其他 PoE 每口 (W)', 'Other PoE per port (W)', 12, 0, 1e4, 0.1],
  ['ports', '每台可用接入口', 'Ports per switch', 48, 1],
  ['portG', '每接入口 (Gb/s)', 'Access port (Gb/s)', 1, 0.1, 1e4, 0.1],
  ['links', '每台在用上联数', 'Uplinks per switch', 2, 1],
  ['linkG', '每条上联 (Gb/s)', 'Per uplink (Gb/s)', 10, 0.1, 1e4, 0.1],
] as const satisfies ReadonlyArray<
  readonly [string, string, string, number, number, number?, number?]
>

type Key = (typeof inputs)[number][0]
export type Office = Record<Key, number>
export const largeOffice = Object.fromEntries(
  inputs.map(([key, , , value]) => [key, value])
) as Office
export const smallOffice = {
  ...largeOffice,
  staff: 100,
  meet: 20,
  desks: 60,
  poe: 8,
  extra: 4,
  survey: 6,
  bgD: 40,
  bgU: 20,
}

const ceil = (n: number) => Math.ceil(n - 1e-9)

export function capacity(v: Office) {
  for (const [key, , , , min, max = 1e6, step = 1] of inputs) {
    const units = (v[key] - min) / step
    if (
      !Number.isFinite(v[key]) ||
      v[key] < min ||
      v[key] > max ||
      Math.abs(units - Math.round(units)) > 1e-6
    )
      return { error: 'range', key, min, max, step } as const
  }
  const active = ceil((v.staff * v.busy) / 100)
  const other = active - v.meet
  if (other < 0) return { error: 'video', active } as const
  const devices = ceil(active * v.factor)
  const aps = Math.max(v.survey, ceil(devices / v.perAP))
  const fixed = aps + v.poe + v.extra
  const margin = 1 + v.growth / 100
  const ports = ceil((v.desks + fixed) * margin)
  const switches = ceil(ports / v.ports)
  const watts = ceil((aps * v.apW + v.poe * v.otherW) * margin)
  const down = v.meet * v.videoD + other * v.webD + v.bgD
  const up = v.meet * v.videoU + other * v.webU + v.bgU
  const ratio = (count: number) => Number(((v.ports * v.portG) / (count * v.linkG)).toFixed(2))
  return {
    error: null,
    active,
    other,
    devices,
    aps,
    ports,
    switches,
    watts,
    down,
    up,
    maxDesks: Math.max(0, Math.floor((switches * v.ports) / margin + 1e-9) - fixed),
    needDown: ceil((100 * down) / v.goal),
    needUp: ceil((100 * up) / v.goal),
    ratio: ratio(v.links),
    afterLoss: v.links > 1 ? ratio(v.links - 1) : null,
  }
}
