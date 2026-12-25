'use client'

import { useState } from 'react'
import { ArrowUpDown } from 'lucide-react'
import {
  bestFlow,
  cars,
  commute,
  compareDemand,
  gateQueue,
  fixedMinutes,
  linkMinutes,
  viaBridge,
} from './traffic'
import LabRange from './LabRange'
import styles from './Commute.module.css'

const usual = commute(0)
const nodes = {
  家: [40, 114],
  A: [236, 38],
  B: [284, 190],
  公司: [480, 114],
} as const

// The arrow on each curved edge sits at the midpoint of a quadratic Bézier.
// Its tangent there is parallel to the line between the endpoints.
function Edge({
  start,
  end,
  bend,
  color,
  active,
}: {
  start: keyof typeof nodes
  end: keyof typeof nodes
  bend: readonly [number, number]
  color: string
  active: boolean
}) {
  const [x, y] = nodes[start]
  const [u, v] = nodes[end]
  const [p, q] = bend
  const midX = (x + 2 * p + u) / 4
  const midY = (y + 2 * q + v) / 4
  const angle = (Math.atan2(v - y, u - x) * 180) / Math.PI
  return (
    <g>
      <path
        d={`M${x} ${y} Q${p} ${q} ${u} ${v}`}
        stroke={active ? color : 'var(--muted-line)'}
        strokeWidth={active ? 8 : 4}
        fill="none"
      />
      <path
        d="M-7 -10 L7 0 L-7 10"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={active ? color : 'var(--copy)'}
        strokeWidth={active ? 6 : 3}
        transform={`translate(${midX},${midY}) rotate(${angle})`}
      />
    </g>
  )
}

export function BridgeExperiment() {
  const [reverse, setReverse] = useState(false)
  const { approach, minutes } = viaBridge(reverse)
  const blue = 'var(--blue)'
  const earth = 'var(--earth)'
  const routeColor = reverse ? earth : blue
  return (
    <figure className={styles.lab} aria-label="车流不变时，反转桥的通行方向">
      <svg viewBox="0 0 520 228" aria-hidden className={styles.graph}>
        <Edge start="家" end="A" bend={[90, 38]} color={blue} active={!reverse} />
        <Edge start="A" end="公司" bend={[410, 38]} color={earth} active={reverse} />
        <Edge start="家" end="B" bend={[110, 190]} color={earth} active={reverse} />
        <Edge start="B" end="公司" bend={[430, 190]} color={blue} active={!reverse} />
        <Edge
          start={reverse ? 'B' : 'A'}
          end={reverse ? 'A' : 'B'}
          bend={[260, 114]}
          color={routeColor}
          active
        />
        {Object.entries(nodes).map(([label, [x, y]]) => (
          <g key={label}>
            <circle cx={x} cy={y} r={label === 'A' || label === 'B' ? 21 : 32} fill="var(--ink)" />
            <text x={x} y={y + 7} fill="var(--paper)">
              {label}
            </text>
          </g>
        ))}
        <text x="124" y="30" fill={blue}>
          {usual.sharedMinutes} 分
        </text>
        <text x="396" y="30" fill={earth}>
          {fixedMinutes} 分
        </text>
        <text x="124" y="216" fill={earth}>
          {fixedMinutes} 分
        </text>
        <text x="396" y="216" fill={blue}>
          {usual.sharedMinutes} 分
        </text>
        <text x="307" y="122" fill="var(--ink)">
          {linkMinutes} 分
        </text>
      </svg>
      <figcaption className={styles.switchLine}>
        <span aria-live="polite" aria-atomic>
          过桥路线 {approach} + {linkMinutes} + {approach} = <b>{minutes} 分钟</b>
        </span>
        <button type="button" onClick={() => setReverse(!reverse)}>
          <ArrowUpDown aria-hidden size={16} />
          改成 {reverse ? 'A 到 B' : 'B 到 A'}
        </button>
      </figcaption>
    </figure>
  )
}

function Adjust({
  label,
  unit,
  value,
  set,
  min,
  max,
  step = 1,
}: {
  label: string
  unit: string
  value: number
  set: (n: number) => void
  min: number
  max: number
  step?: number
}) {
  const description = value.toLocaleString('zh-CN') + ' ' + unit
  return (
    <label className={styles.slider}>
      {label}
      <LabRange
        label={label}
        description={description}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={set}
      />
      <span>{description}</span>
    </label>
  )
}

// Plot both commute times on one set of axes. The intersection stays put
// while the reader moves the cursor through the two demand regimes.
const demandSeries = Array.from({ length: 11 }, (_, i) => {
  const cars = 1200 + i * 100
  return { cars, ...compareDemand(cars) }
})
const breakEven = demandSeries.find((t) => t.change === 0)!
const demandX = (n: number) => 86 + 0.497 * (n - 1200)
const demandY = (minutes: number) => 226 - (minutes - 24) * 8.5

function DemandPlot({ demand }: { demand: number }) {
  const times = compareDemand(demand)
  const cross = demandX(breakEven.cars)
  const meeting = demandY(breakEven.after)
  return (
    <>
      <div className={styles.legend}>
        <span>
          通桥前 <b>{times.before} 分</b>
        </span>
        <span>
          全走新桥 <b>{times.after} 分</b>
        </span>
      </div>
      <svg className={styles.demand} viewBox="0 0 640 274" aria-hidden>
        {[26, 34, 42].map((t) => (
          <g key={t}>
            <text x="65" y={demandY(t) + 7} textAnchor="end" fill="var(--copy)">
              {t} 分
            </text>
            <path
              d={'M80 ' + demandY(t) + 'H607'}
              stroke="var(--line-dark)"
              strokeDasharray="6 5"
              strokeWidth="1.6"
            />
          </g>
        ))}
        <path
          d={'M86 ' + demandY(26) + 'L' + cross + ' ' + meeting + 'L86 ' + demandY(32) + 'Z'}
          fill="var(--teal)"
          opacity=".13"
        />
        <path
          d={'M583 ' + demandY(46) + 'L' + cross + ' ' + meeting + 'L583 ' + demandY(37) + 'Z'}
          fill="var(--jam)"
          opacity=".12"
        />
        {[1200, 1600, 1900, 2200].map((n) => (
          <text
            key={n}
            x={demandX(n)}
            y="260"
            textAnchor="middle"
            fill={n === breakEven.cars ? 'var(--ink)' : 'var(--copy)'}
            fontWeight={n === breakEven.cars ? 700 : 460}
          >
            {n} 辆
          </text>
        ))}
        <path
          d={'M' + cross + ' ' + (meeting + 7) + 'V236'}
          stroke="var(--copy)"
          strokeDasharray="5 5"
          strokeWidth="2.2"
        />
        <path
          d={'M' + demandX(demand) + ' 23V228'}
          stroke="var(--ink)"
          strokeWidth="2"
          opacity=".5"
        />
        {(['before', 'after'] as const).map((key, i) => {
          const color = i ? 'var(--sea)' : 'var(--copy)'
          return (
            <g key={key}>
              <polyline
                points={demandSeries.map((t) => demandX(t.cars) + ',' + demandY(t[key])).join(' ')}
                strokeWidth="5"
                stroke={color}
                fill="none"
              />
              <circle
                cx={demandX(demand)}
                cy={demandY(times[key])}
                r="10"
                strokeWidth="3.5"
                stroke="var(--figure)"
                fill={color}
              />
            </g>
          )
        })}
        <circle
          cx={cross}
          cy={meeting}
          r={demand === breakEven.cars ? 12 : 8}
          fill="var(--figure)"
          stroke="var(--ink)"
          strokeWidth="4"
        />
        <text
          x={cross - 13}
          y={meeting - 38}
          fontWeight="600"
          textAnchor="middle"
          fill="var(--ink)"
          stroke="var(--figure)"
          strokeWidth="9"
          paintOrder="stroke"
        >
          同为 34 分钟
        </text>
      </svg>
    </>
  )
}

export function DemandExperiment() {
  const [demand, setDemand] = useState(cars)
  const { change } = compareDemand(demand)
  return (
    <figure className={styles.lab} aria-label="早高峰总车数与通勤时间">
      <Adjust
        label="早高峰总车数"
        min={1200}
        max={2200}
        step={100}
        unit="辆"
        value={demand}
        set={setDemand}
      />
      <DemandPlot demand={demand} />
      <figcaption aria-live="polite">
        {demand.toLocaleString('zh-CN')} 辆车时，
        <b>
          {change === 0
            ? '通桥前后一样快'
            : `每人${change > 0 ? '多花' : '节省'} ${Math.abs(change)} 分钟`}
        </b>
        。
      </figcaption>
    </figure>
  )
}

const savings = (flow: number, wait: number) => {
  const seconds =
    Math.round((((usual.totalMinutes - commute(flow, wait).totalMinutes) * 60) / cars) * 10) / 10
  if (!seconds) return '和没修桥一样久'
  return `人均${seconds > 0 ? '省' : '多花'} ${Math.abs(seconds)} 秒`
}

export function GateExperiment() {
  const [wait, setWait] = useState(2)
  const best = bestFlow(wait)
  const original = bestFlow(0)
  return (
    <figure className={styles.lab} aria-label="增加核验时间后重新分配过桥名额">
      <Adjust label="每车核验等待" min={0} max={5} unit="分钟" value={wait} set={setWait} />
      <figcaption aria-live="polite" aria-atomic>
        <div className={styles.cost}>
          <span>照发 {original} 张</span>
          {savings(original, wait)}
        </div>
        <div className={styles.cost}>
          <b>重算后发 {best} 张</b>
          <b>{savings(best, wait)}</b>
        </div>
      </figcaption>
    </figure>
  )
}

export function QueueExperiment() {
  const [spread, setSpread] = useState(10)
  const { peak, finish, vehicleMinutes, averageWait } = gateQueue(spread)
  const x = (minute: number) => 40 + 7.4 * minute
  const y = 164 - peak * 0.4
  const profile = `M40 164 L${x(spread)} ${y} L${x(finish)} 164 L484 164`
  return (
    <figure className={styles.lab} aria-label="同样 400 辆车，错开到达时间会怎样">
      <Adjust
        label="400 辆车分散在"
        min={10}
        max={60}
        step={10}
        value={spread}
        unit="分钟"
        set={setSpread}
      />
      <svg className={styles.graph} viewBox="0 0 524 205" aria-hidden>
        {[0, 20, 40, 60].map((minute) => (
          <g key={minute}>
            <path d={`M${x(minute)} 40V164`} stroke="var(--muted-line)" strokeDasharray="5 5" />
            <text x={x(minute)} y="195" fill="var(--copy)">
              {['8:00', '8:20', '8:40', '9:00'][minute / 20]}
            </text>
          </g>
        ))}
        <path d="M40 164H484" stroke="var(--muted-line)" strokeWidth="2" />
        {peak > 0 && (
          <path
            d={'M' + x(spread) + ' ' + y + 'V164'}
            stroke="var(--jam)"
            strokeDasharray="4 4"
            strokeWidth={2}
          />
        )}
        <path d={profile + 'Z'} fill="var(--jam)" opacity="0.16" />
        <path
          d={profile}
          fill="none"
          stroke={peak ? 'var(--jam)' : 'var(--blue)'}
          strokeLinejoin="round"
          strokeWidth="4"
        />
        {peak > 0 && <circle cx={x(spread)} cy={y} r="6" fill="var(--jam)" />}
        <text
          x={peak ? x(spread) : 262}
          y={peak ? y - 17 : 105}
          fill="var(--ink)"
          strokeWidth={9}
          stroke="var(--figure)"
          paintOrder="stroke"
        >
          {peak ? `最多排 ${peak} 辆` : '没有积压'}
        </text>
      </svg>
      <figcaption aria-live="polite">
        {peak ? (
          <>
            队伍最长时有 <b>{peak} 辆</b>。合计等待 {vehicleMinutes.toLocaleString('zh-CN')}{' '}
            分钟，平均每车等 <b>{averageWait} 分钟</b>。
          </>
        ) : (
          '均匀到达时，闸机处理得过来，排队等待为 0 分钟。'
        )}
      </figcaption>
    </figure>
  )
}
