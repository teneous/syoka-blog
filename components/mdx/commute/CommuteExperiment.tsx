'use client'

import { type ReactNode, useEffect, useState } from 'react'
import { ArrowRight, ChevronLeft, RotateCcw } from 'lucide-react'
import CommuteMap from './CommuteMap'
import { bestFlow, cars, commute, fixedMinutes, linkMinutes } from './traffic'
import LabRange from './LabRange'
import styles from './Commute.module.css'

const original = commute(0)
const optimum = bestFlow(0)
const nextAction = ['试走新桥', '大家都走呢？', '试试分流', '重新看']

function Caption({ step, flow }: { step: number; flow: number }) {
  const t = commute(flow)
  const filling = step === 2 && flow < cars
  const duration = step === 0 ? original.oldMinutes : step === 3 ? t.average : t.shortcutMinutes
  const title = [
    '两边一样久',
    '你走新桥',
    filling ? '车越来越多' : '都走新桥',
    flow === optimum ? '人均用时最短' : '平均每人用时',
  ][step]
  let note = [
    '柏油路短又平，碎石路绕得远，还得躲坑。',
    '黄车绕开碎石路，比白车早到 14 分钟。',
    filling ? '每段柏油路上的车都在增加。' : '柏油路上车流翻倍，比平时慢了 6 分钟。',
  ][step]
  if (step === 3) {
    if (!flow) note = '没人过桥，大家都回到了原来的 36 分钟。'
    else if (flow === cars) note = '人人都抄近路，大家都慢了 6 分钟。'
    else note = `走新桥 ${t.shortcutMinutes} 分钟，走老路 ${t.oldMinutes} 分钟。`
  }
  return (
    <div className={styles.caption} aria-live="polite" aria-atomic>
      <div className={styles.headline}>
        {title}{' '}
        <span className={styles.sum} data-jam={step === 2 && flow >= 1200}>
          {step !== 3 && (
            <>
              <span className={styles.paved}>{t.sharedMinutes}</span>
              {' + '}
              {step === 0 ? (
                <span className={styles.rough}>{fixedMinutes}</span>
              ) : (
                <>
                  {linkMinutes}
                  {' + '}
                  <span className={styles.paved}>{t.sharedMinutes}</span>
                </>
              )}
              {' = '}
            </>
          )}
          <b>{duration}</b> 分钟
        </span>
      </div>
      <div className={styles.note}>{note}</div>
    </div>
  )
}

export function CommuteStory() {
  const [step, setStep] = useState(0)
  const [flow, setFlow] = useState(0)
  const [paused, setPaused] = useState(true)
  const [reduced, setReduced] = useState(true)
  const filling = step === 2 && flow < cars
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setPaused(media.matches)
      setReduced(media.matches)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!filling || paused) return
    const timer = window.setInterval(() => setFlow((current) => Math.min(current + 200, cars)), 260)
    return () => window.clearInterval(timer)
  }, [filling, paused])

  function go(next: number) {
    setStep(next)
    const animate = next === 2 && step === 1 && !paused && !reduced
    setFlow(next === 3 ? optimum : next === 2 && !animate ? cars : 0)
  }
  return (
    <figure id="commute" className={styles.story} aria-label="黄车的上班路线">
      <CommuteMap
        shot={{ step, traffic: commute(flow), paused, still: reduced }}
        onPause={() => setPaused(!paused)}
      />
      <div aria-hidden className={styles.track}>
        {nextAction.map((name, i) => (
          <span key={name} data-active={i <= step} />
        ))}
      </div>
      <figcaption className={styles.controls}>
        <Caption step={step} flow={flow} />
        {step === 3 && (
          <label className={styles.slider}>
            上桥车辆
            <LabRange
              label="上桥车辆"
              description={flow + ' 辆'}
              value={flow}
              min={0}
              max={cars}
              step={200}
              onChange={setFlow}
            />
            <span>{flow.toLocaleString('zh-CN')} 辆</span>
          </label>
        )}
        <div className={styles.actions}>
          {step > 0 && (
            <button
              type="button"
              className={styles.back}
              aria-label="上一步"
              title="上一步"
              onClick={() => go(step - 1)}
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <button
            className={styles.next}
            type="button"
            onClick={() => (filling ? setFlow(cars) : go((step + 1) % nextAction.length))}
          >
            {filling ? '看结果' : nextAction[step]}
            {step === 3 ? <RotateCcw size={16} /> : <ArrowRight size={17} />}
          </button>
        </div>
      </figcaption>
    </figure>
  )
}

export default function CommuteExperiment({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const split = title.indexOf('，') + 1
  return (
    <div className={styles.article}>
      <h1>
        {title.slice(0, split)}
        <span>{title.slice(split)}</span>
      </h1>
      <div className={styles.lessons}>{children}</div>
    </div>
  )
}
