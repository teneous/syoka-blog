'use client'

import { useId, useState } from 'react'
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Shuffle } from 'lucide-react'
import { friendships, printJobs, schedules, shortestSchedule, windowCounts } from './perspectives'
import styles from './Commute.module.css'
import art from './PerspectiveLabs.module.css'

export { ClassSizeExperiment } from './Classroom'

const positions = [
  [62, 149],
  [224, 58],
  [224, 237],
  [458, 58],
  [458, 237],
  [620, 149],
]
const names = ['我', '小林', '老何', '小满', '小周', '阿哲']

export function FriendshipExperiment() {
  const [joined, setJoined] = useState(false)
  const { edges, hops, reached } = friendships(joined)
  const uid = useId()
  return (
    <figure className={styles.lab} aria-label="朋友数不变，消息能传多远">
      <div className={art.head}>
        <span>
          每人认识 <b>2 人</b>
        </span>
        <span aria-live="polite">
          知道消息 <strong>{reached} / 6</strong> 人
        </span>
      </div>
      <svg viewBox="0 0 682 321" className={art.network} aria-hidden>
        <defs>
          <image
            id={uid + 'people'}
            href="/static/images/commute/portraits.webp"
            width="1536"
            height="1024"
          />
          <clipPath id={uid + 'face'}>
            <circle r="42" />
          </clipPath>
        </defs>
        <g fill="none" strokeLinecap="round">
          {edges.map(([a, b]) => {
            const [x1, y1] = positions[a]
            const [x2, y2] = positions[b]
            const active = Number.isFinite(hops[b])
            const bend = x1 === x2 ? 'Q' + (x1 + (x1 < 340 ? 106 : -106)) + ' 146 ' : 'L'
            const d = 'M' + x1 + ' ' + y1 + bend + x2 + ' ' + y2
            return (
              <g key={a + '-' + b}>
                <path d={d} stroke="var(--muted-line)" strokeWidth={4} />
                {active && (
                  <path
                    d={d}
                    stroke={
                      joined && Math.abs(a - b) === 2 && a > 0 && b < 5
                        ? 'var(--sea)'
                        : 'var(--aqua)'
                    }
                    strokeWidth="5.5"
                    className={art.transmit}
                    pathLength={1}
                    style={{ animationDelay: Math.min(hops[a], hops[b]) * 400 + 'ms' }}
                  />
                )}
              </g>
            )
          })}
        </g>
        {positions.map(([x, y], i) => {
          const heard = Number.isFinite(hops[i])
          const delay = heard ? hops[i] * 400 + 'ms' : '0s'
          return (
            <g key={i} transform={'translate(' + x + ' ' + y + ')'} textAnchor="middle">
              <circle r="49" fill="var(--figure)" stroke="var(--muted-line)" strokeWidth="3" />
              <g
                clipPath={'url(#' + uid + 'face)'}
                style={{ transitionDelay: delay }}
                className={art.portrait}
                data-heard={heard}
              >
                <svg
                  x="-42"
                  y="-42"
                  width="84"
                  height="84"
                  viewBox={(i % 3) * 512 + ' ' + Math.floor(i / 3) * 512 + ' 512 512'}
                >
                  <use href={'#' + uid + 'people'} />
                </svg>
              </g>
              {heard && (
                <g className={art.received} style={{ animationDelay: delay }}>
                  <circle
                    r="49"
                    fill="none"
                    stroke={i ? 'var(--aqua)' : 'var(--ink)'}
                    strokeWidth={4}
                  />
                  <circle
                    cx="37"
                    cy="32"
                    r="16"
                    fill="var(--aqua)"
                    stroke="var(--figure)"
                    strokeWidth="3"
                  />
                  <Check x={27} y={22} size={20} color="var(--figure)" strokeWidth={3.2} />
                </g>
              )}
              <text
                y="78"
                fontSize="25"
                fontWeight="560"
                fill="var(--ink)"
                strokeWidth="12"
                stroke="var(--figure)"
                paintOrder="stroke"
              >
                {names[i]}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className={art.head}>
        <span aria-live="polite">
          {joined ? '连成一个环，所有人都能收到。' : '分成两群，消息传不到右边。'}
        </span>
        <button type="button" className={art.action} onClick={() => setJoined(!joined)}>
          <Shuffle aria-hidden size={16} />
          {joined ? '恢复两个圈子' : '换两条连线'}
        </button>
      </figcaption>
    </figure>
  )
}

function Choices({
  labels,
  current,
  onChange,
  label,
}: {
  labels: string[]
  current: number
  onChange: (index: number) => void
  label: string
}) {
  return (
    <div className={art.choices} role="group" aria-label={label}>
      {labels.map((name, i) => (
        <button key={name} type="button" aria-pressed={i === current} onClick={() => onChange(i)}>
          <span>{name}</span>
        </button>
      ))}
    </div>
  )
}

export function FeedbackExperiment() {
  const [lag, setLag] = useState(0)
  const [index, setIndex] = useState(1)
  const counts = windowCounts(lag === 1)
  const actual = counts[index]
  const report = counts[Math.max(0, index - lag)]
  const movement = 25 - report
  const x = (i: number) => 72 + 62 * i
  const y = (n: number) => 228 - 4.8 * n
  const points = counts.map((n, i) => x(i) + ',' + y(n)).join(' ')
  const ink = lag ? 'var(--jam)' : 'var(--teal)'
  const change =
    movement === 0 ? '无需调整' : (movement < 0 ? '调走' : '调回') + Math.abs(movement) + ' 人'
  return (
    <figure className={styles.lab} aria-label="食堂甲窗口十天的客流变化">
      <div className={art.head}>
        <b>甲窗口人数</b>
        <Choices
          label="报表送达时间"
          current={lag}
          onChange={(n) => {
            setLag(n)
            setIndex(1)
          }}
          labels={['当天', '晚一天']}
        />
      </div>
      <svg viewBox="0 0 664 258" className={art.curve} aria-hidden>
        {[40, 25, 10].map((n) => (
          <g key={n}>
            <text x="49" y={y(n) + 8} textAnchor="end" fill="var(--copy)">
              {n}
            </text>
            <line
              x1="61"
              x2="645"
              y1={y(n)}
              y2={y(n)}
              strokeWidth={n === 25 ? 2 : 1}
              stroke={n === 25 ? 'var(--aqua)' : 'var(--line-dark)'}
              strokeDasharray={n === 25 ? '7 6' : undefined}
            />
          </g>
        ))}
        <path d={'M72 108L' + points + 'L630 108Z'} fill={ink} opacity=".08" />
        <path
          d={'M' + x(index) + ' 12V209'}
          stroke="var(--copy)"
          strokeDasharray="3 5"
          strokeWidth="2"
        />
        <g key={lag}>
          <polyline
            points={points}
            pathLength={1}
            className={art.trace}
            stroke={ink}
            fill="none"
            strokeLinejoin="round"
            strokeWidth="5"
          />
          {counts.map((n, i) => (
            <g key={i}>
              <circle
                cx={x(i)}
                cy={y(n)}
                r="6.8"
                stroke="var(--figure)"
                strokeWidth="2"
                fill={ink}
                className={art.received}
                style={{ animationDelay: i * 105 + 'ms' }}
              />
              <text
                x={i === 0 ? 62 : x(i)}
                y="239"
                fill={index === i ? 'var(--ink)' : 'var(--copy)'}
                fontWeight={index === i ? 760 : 450}
                textAnchor="middle"
              >
                {i === 0 ? '第1天' : i + 1}
              </text>
            </g>
          ))}
        </g>
        <circle
          cx={x(index)}
          cy={y(actual)}
          r="14"
          fill="var(--figure)"
          stroke={ink}
          strokeWidth="4"
        />
        <circle cx={x(index)} cy={y(actual)} r="7" fill={ink} />
      </svg>
      <div className={art.dayLine}>
        <div className={art.steppers}>
          <button
            type="button"
            title="前一天"
            aria-label="前一天"
            disabled={!index}
            onClick={() => setIndex(index - 1)}
          >
            <ChevronLeft aria-hidden size={18} />
          </button>
          <b>第 {index + 1} 天</b>
          <button
            type="button"
            title="后一天"
            aria-label="后一天"
            disabled={index === counts.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            <ChevronRight aria-hidden size={18} />
          </button>
        </div>
        <span>
          <i />
          目标 25 人
        </span>
      </div>
      <figcaption aria-live="polite" aria-atomic className={art.reports}>
        <div>
          实际人数<b>{actual} 人</b>
        </div>
        <div>
          报表人数<b style={{ color: ink }}>{report} 人</b>
        </div>
        <ArrowRight size={18} aria-hidden />
        <div>
          {change}
          <b>明天 {actual + movement} 人</b>
        </div>
      </figcaption>
    </figure>
  )
}

// Tiny print samples act as row labels. The poster also appears in the
// printer diagram later in the article.
function PrintSample({ job }: { job: number }) {
  if (job === 2)
    return (
      <svg aria-hidden className={art.sample} viewBox="3 28 610 548">
        <image href="/static/images/commute/press.webp" width="1254" height="1254" />
      </svg>
    )
  return (
    <svg
      aria-hidden
      className={art.sample}
      viewBox="0 0 48 48"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {job === 0 ? (
        <g transform="rotate(-7 24 24)">
          <rect x="7.5" y="4" width="33" height="41" rx="2" fill="#ad9169" stroke="#806242" />
          <rect x="10" y="6.5" width="28" height="36" rx="1" fill="#fffef7" stroke="#d9cdbb" />
          <rect x="17.5" y="3" width="13" height="5.2" rx="1.4" fill="#455861" stroke="#35424b" />
          <path d="M20 4.5H28" stroke="#abb5b8" strokeWidth="1.2" />
          <path d="M14 14H33" stroke="#317473" strokeWidth="2.7" />
          {[19, 27, 35].map((y) => (
            <g transform={'translate(14 ' + y + ')'} key={y}>
              <rect width="4" height="4" rx=".4" stroke="#789995" />
              {y < 35 && <path d="M0.5 1.5L2.2 3 5.3-.8" stroke="#005b52" strokeWidth="1.35" />}
              <path d="M8 1.9H19" stroke="#879697" strokeWidth="1.6" />
            </g>
          ))}
        </g>
      ) : (
        <g transform="rotate(6 24 24)">
          <rect x="6.5" y="6.5" width="33" height="38" rx="1.7" fill="#243f51" />
          <rect x="8.5" y="5.5" width="32" height="37" rx="1.3" fill="#fffaf0" stroke="#b2aea4" />
          <rect x="10" y="4" width="31.5" height="37" rx="1.4" fill="#fffef9" stroke="#bbb9ae" />
          <path d="M10 5Q10 4 11 4H14V41H11Q10 41 10 40Z" fill="#3b6282" />
          <path d="M18 9H33" stroke="#31577b" strokeWidth="2.6" />
          <path
            d="M18 14H37M18 17H29M18 30H37M18 33H37M18 36H30"
            stroke="#9ba5ab"
            strokeWidth="1.4"
          />
          <rect x="17" y="20" width="9" height="7" rx=".65" fill="#d9a762" />
          <path d="M29 21H37M29 24H36M29 27H33" stroke="#7896ab" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  )
}

const jobMinutes = printJobs.reduce((total, job) => total + job.minutes, 0)

export function ScheduleExperiment() {
  const [mode, setMode] = useState(1)
  const deadline = mode === 2
  const best = shortestSchedule(deadline ? 9 : jobMinutes)
  const schedule = mode === 0 ? schedules[5] : best
  const pickups = schedule.order.map((i) => schedule.finished[i])
  return (
    <figure
      className={styles.lab + ' ' + art.printShop}
      aria-label="三份任务，三个人分别等到什么时候"
    >
      <Choices
        label="打印次序"
        labels={['长的先印', '短的先印', '海报限时 9 分']}
        current={mode}
        onChange={setMode}
      />
      <div className={art.key} aria-hidden>
        <span>
          <i className={art.waiting} />
          排队
        </span>
        <span>
          <i className={art.printing} />
          打印
        </span>
        <span>每格 1 分钟</span>
      </div>
      <div className={art.gantt} aria-hidden>
        <div className={art.axis}>
          <span>顺序</span>
          <div className={art.scale}>
            {[0, 3, 6, 9, 12].map((n) => (
              <span
                key={n}
                data-cut={deadline && n === 9}
                style={{ left: (n / jobMinutes) * 100 + '%' }}
              >
                {n}
              </span>
            ))}
          </div>
          <span>取件</span>
        </div>
        {printJobs.map(({ name, minutes }, i) => {
          const end = schedule.finished[i]
          const position = schedule.order.indexOf(i)
          return (
            <div
              key={name}
              className={art.job}
              style={{ transform: `translateY(${(position - i) * 100}%)` }}
            >
              <span>
                <PrintSample job={i} />
                {name}
              </span>
              <div className={art.ruler}>
                <div
                  className={art.block}
                  style={{ transform: `translateX(${(end / jobMinutes - 1) * 100}%)` }}
                >
                  {Array.from({ length: jobMinutes }, (_, j) => (
                    <i key={j} className={j < jobMinutes - minutes ? art.waiting : art.printing} />
                  ))}
                </div>
              </div>
              <span>
                <b>{end}</b> 分
              </span>
            </div>
          )
        })}
        {deadline && <div className={art.limit} />}
      </div>
      <figcaption aria-live="polite" aria-atomic className={art.result}>
        <span className="sr-only">
          {schedule.order
            .map((i) => {
              const job = printJobs[i]
              return `${job.name}排队 ${schedule.finished[i] - job.minutes} 分钟，打印 ${job.minutes} 分钟`
            })
            .join('。')}
          。
        </span>
        <span>三人合计</span>
        <span>
          {pickups.join(' + ')} = <b className={art.mark}>{schedule.total}</b> 分钟
        </span>
      </figcaption>
      <details className={art.orders}>
        <summary>
          对照六种排法
          <ChevronDown size={16} aria-hidden />
        </summary>
        <ol>
          {schedules.map((s) => (
            <li key={s.order.join()} aria-current={s === schedule ? 'true' : undefined}>
              <span>{s.order.map((j) => printJobs[j].name).join(' → ')}</span>
              {deadline && s.finished[2] > 9 ? (
                <span>海报超时</span>
              ) : s === best ? (
                <b>最短 {s.total} 分</b>
              ) : (
                <span>{s.total} 分</span>
              )}
            </li>
          ))}
        </ol>
      </details>
    </figure>
  )
}
