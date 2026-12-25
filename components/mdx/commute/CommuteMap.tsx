'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Pause, Play } from 'lucide-react'
import type { City, Shot } from './city'
import { lengths, project, upper, lower, shortcut, position, isGravel } from './routes'
import { fixedMinutes, linkMinutes } from './traffic'
import styles from './Commute.module.css'

// Keep the same bends and road surfaces when WebGL isn't available.
function projected(i: number, t: number) {
  const point = position(i, t * lengths[i])
  const [x, y] = project(point.x, point.z)
  return [x * 10, y * 5]
}

const strokes = lengths.map((_, i) =>
  Array.from({ length: 51 }, (_, n) =>
    projected(i, n / 50)
      .map((value) => value.toFixed(1))
      .join(',')
  ).join(' ')
)
const route = (indices: number[]) => 'M' + indices.map((i) => strokes[i]).join(' ')

function Vehicle({
  path,
  traffic,
  comparison,
}: {
  path: number[]
  traffic: Shot['traffic']
  comparison: boolean
}) {
  const crossing = path === shortcut
  const duration = crossing ? traffic.shortcutMinutes : traffic.oldMinutes
  const first = path === lower ? fixedMinutes : traffic.sharedMinutes
  const distance = lengths[path[0]] / path.reduce((sum, i) => sum + lengths[i], 0)
  const total = comparison ? traffic.oldMinutes + 7 : duration
  const times = crossing ? [0, first, duration - first, duration] : [0, first, duration]
  const points = crossing ? [0, distance, 1 - distance, 1] : [0, distance, 1]
  const fractions = comparison
    ? [0, ...times.map((t) => (t + 2.5) / total), 1]
    : times.map((t) => t / total)
  const color = path === lower ? '#fff' : '#ffce28'
  return (
    <g>
      <rect
        x="-26"
        y="-16"
        width="52"
        height="32"
        rx="10"
        fill={color}
        stroke="#243544"
        strokeWidth="3"
      />
      <rect x="-15" y="-12" width="28" height="24" rx="5" fill="#243544" />
      <rect x="-10" y="-12" width="14" height="24" fill={color} />
      <animateMotion
        path={route(path)}
        rotate="auto"
        dur={`${total / 4}s`}
        calcMode="linear"
        keyTimes={fractions.join(';')}
        keyPoints={(comparison ? [0, ...points, 1] : points).join(';')}
        begin="-2s"
        repeatCount="indefinite"
      />
    </g>
  )
}

function Diagram({ step, traffic, paused }: Shot) {
  const svg = useRef<SVGSVGElement>(null)
  const crossing = step === 1 || step === 2 || traffic.shortcutCars > 0
  const busy = traffic.shortcutCars >= 1200
  useEffect(() => {
    if (paused) svg.current?.pauseAnimations()
    else svg.current?.unpauseAnimations()
  }, [paused])
  return (
    <svg
      ref={svg}
      className={styles.layer}
      viewBox="0 0 1000 500"
      preserveAspectRatio="none"
      aria-hidden
    >
      <image
        href="/static/images/commute/roads.webp"
        width="1000"
        height="500"
        preserveAspectRatio="none"
      />
      <g fill="none" strokeLinejoin="round">
        {busy &&
          [0, 3].map((i) => (
            <g key={i}>
              <path d={route([i])} stroke="#dc4f27" strokeWidth="43" />
              <path
                d={route([i])}
                stroke="#fff"
                strokeWidth="15"
                strokeDasharray="23 14"
                className={styles.stream}
                style={{ animationPlayState: paused ? 'paused' : 'running' }}
              />
            </g>
          ))}
        {step > 0 && (
          <>
            <path d={route([4])} stroke="#fff" strokeWidth="50" />
            <path d={route([4])} stroke={crossing ? '#2462bb' : '#697481'} strokeWidth="43" />
            <path d={route([4])} stroke="#fff" strokeWidth="4" strokeDasharray="23 14" />
          </>
        )}
      </g>
      <g key={step}>
        <Vehicle path={crossing ? shortcut : upper} traffic={traffic} comparison={step < 2} />
        {step < 2 && <Vehicle path={lower} traffic={traffic} comparison />}
      </g>
    </svg>
  )
}

function RoadSign({ index, shot }: { index: number; shot: Shot }) {
  const rough = isGravel(index)
  const minutes = rough ? fixedMinutes : shot.traffic.sharedMinutes
  const busy = !rough && minutes >= 16
  return (
    <span
      className={styles.time}
      data-bottom={index >= 2}
      data-surface={rough ? 'gravel' : busy ? 'jam' : 'paved'}
      style={{ left: ['30%', '63%', '37%', '70%'][index] }}
    >
      {rough ? '碎石路' : '柏油路'}
      {shot.step === 2 && minutes > 10 && (
        <>
          <small>10</small>
          <ArrowRight size="1em" />
        </>
      )}
      <b>{minutes}</b> 分
    </span>
  )
}

export default function CommuteMap({ shot, onPause }: { shot: Shot; onPause: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const marker = useRef<HTMLDivElement>(null)
  const caption = useRef<HTMLDivElement>(null)
  const city = useRef<City | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const el = canvas.current!
    let disposed = false
    function fallback() {
      if (disposed) return
      city.current?.dispose()
      city.current = null
      setReady(false)
    }
    el.addEventListener('webglcontextlost', fallback)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (disposed || !entry.isIntersecting) return
        observer.disconnect()
        const context = el.getContext('webgl2', { antialias: true })
        if (!context) return
        import('./city')
          .then(({ createCity }) => {
            if (disposed || context.isContextLost()) return
            city.current = createCity(el, context, marker.current!, caption.current!)
            setReady(true)
          })
          .catch(fallback)
      },
      { rootMargin: '180px' }
    )
    observer.observe(el)
    return () => {
      disposed = true
      observer.disconnect()
      el.removeEventListener('webglcontextlost', fallback)
      city.current?.dispose()
      city.current = null
    }
  }, [])
  useEffect(() => {
    if (ready) city.current?.update(shot)
  }, [ready, shot])

  const { step, paused, traffic: t } = shot
  const label = paused ? '播放车流' : '暂停车流'
  const bridge = step === 1 || step === 2 || t.shortcutCars > 0
  const minutes = t.sharedMinutes
  const description =
    step === 1
      ? '黄车走新桥，避开了碎石路。白车仍走老路，晚到 14 分钟。'
      : bridge
        ? `黄车避开了碎石路。两段柏油路各 ${minutes} 分钟，过桥 ${linkMinutes} 分钟。`
        : step === 0
          ? `黄车先走柏油路，用 ${minutes} 分钟，再走坑洼的碎石路，用 ${fixedMinutes} 分钟。白车顺序相反，两车同时到达。`
          : '没人上桥，两条老路各有一段柏油路和一段碎石路。'
  return (
    <div className={styles.map}>
      <div className={styles.layer} role="img" aria-label={description}>
        {!ready && <Diagram {...shot} />}
        <canvas
          ref={canvas}
          aria-hidden
          className={styles.layer}
          style={{ visibility: ready ? 'visible' : 'hidden' }}
        />
        <div className={styles.marker} hidden={!ready || step === 0} ref={marker} aria-hidden>
          <span>你</span>
          <span className={styles.arrival}>早到 14 分</span>
        </div>
        <div aria-hidden className={styles.signs}>
          <span className={styles.place} style={{ left: '11%' }}>
            家
          </span>
          <span className={styles.place} style={{ left: '89%' }}>
            公司
          </span>
          <div ref={caption} className={styles.beat} hidden={!ready || step !== 0} />
          <RoadSign index={0} shot={shot} />
          <RoadSign index={3} shot={shot} />
          {bridge ? (
            <span className={styles.bridgeTime}>过桥 {linkMinutes} 分</span>
          ) : (
            <>
              <RoadSign index={1} shot={shot} />
              <RoadSign index={2} shot={shot} />
            </>
          )}
        </div>
      </div>
      <button
        type="button"
        className={styles.pause}
        aria-label={label}
        title={label}
        onClick={onPause}
      >
        {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
      </button>
    </div>
  )
}
