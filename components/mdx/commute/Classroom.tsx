'use client'

import { useId, useState } from 'react'
import { classMeans } from './perspectives'
import LabRange from './LabRange'
import figure from './Commute.module.css'
import art from './PerspectiveLabs.module.css'

// Draw each desk once, rather than relying on an illustration to get the headcount right.
// Each consecutive block of five seats lies on the same side of the movable partition.
const desks = [
  1, 4, 0, 3, 5, 5, 2, 1, 4, 0, 0, 3, 4, 1, 2, 4, 1, 5, 0, 3, 2, 5, 3, 4, 1, 1, 0, 2, 5, 4, 3, 4, 1,
  2, 3, 0, 5, 3, 1, 2, 1, 2, 0, 4, 5, 5, 0, 4, 2, 3,
]

const partitionX = (students: number) => 40 + (students / 5) * 74
const railInset = (partitionX(5) / 820) * 100 + '%'

function Classroom({ a }: { a: number }) {
  const uid = useId()
  const ref = (name: string) => 'url(#' + uid + name + ')'
  const divide = partitionX(a)
  return (
    <svg className={art.school} viewBox="0 0 820 444" aria-hidden>
      <defs>
        <image
          id={uid + 'desks'}
          href="/static/images/commute/classroom.webp"
          width="1536"
          height="1024"
        />
        <pattern id={uid + 'parquet'} width="116" height="36" patternUnits="userSpaceOnUse">
          <rect width="116" height="36" fill="#efe4d0" />
          <path d="M0 18H116V36H0Z" fill="#ebddc7" />
          <path d="M0 0H116M0 18H116M30 0V18M92 18V36" stroke="#d5bea0" opacity=".62" />
          <path d="M0 2H116M0 20H116" stroke="#fffaf0" opacity=".54" />
          <path d="M4 12H68M40 28H116M8 31H46" stroke="#dfcbac" opacity=".6" />
        </pattern>
        <linearGradient id={uid + 'shade'} x2="0" y2="1">
          <stop stopColor="#2b425e" stopOpacity=".32" />
          <stop offset=".13" stopColor="#7d807a" stopOpacity=".04" />
          <stop offset=".9" stopColor="#bfa272" stopOpacity=".08" />
          <stop offset="1" stopColor="#6a4936" stopOpacity=".19" />
        </linearGradient>
        <linearGradient id={uid + 'plaster'} x2="0" y2="1">
          <stop stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e2d4be" />
        </linearGradient>
        <linearGradient id={uid + 'sun'} x2="1" y2=".3">
          <stop stopColor="#fff9df" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffebbd" stopOpacity="0" />
        </linearGradient>
        <g id={uid + 'plant'}>
          <ellipse cx="3" cy="7" rx="17" ry="11" fill="#483621" opacity=".18" />
          <circle r="14" fill="#b47842" />
          <circle r="10" fill="#53402a" />
          {[20, 87, 146, 214, 257, 310].map((a, i) => (
            <g key={a} transform={'rotate(' + a + ')'}>
              <path d="M0 3Q-13-9 0-23Q10-10 0 3" fill={['#396849', '#879f58', '#5e8e58'][i % 3]} />
              <path d="M0 0V-18" stroke="#a7bf78" strokeWidth="1.4" />
            </g>
          ))}
        </g>
        <g id={uid + 'clock'}>
          <circle cy="2" r="15" fill="#78644b" opacity=".26" />
          <circle r="14" stroke="#686d65" strokeWidth="2" fill="#fffdf2" />
          <path d="M-7 -3L0 0L5 -9" stroke="#2b3546" strokeLinecap="round" strokeWidth="2.4" />
        </g>
        <g id={uid + 'window'}>
          <path d="M0 0L218 94V151L0 58Z" fill={ref('sun')} />
          <path d="M0 26L158 93M0 32L158 99" stroke="#c3a889" opacity=".23" strokeWidth="2" />
          <rect x="-5" width="13" height="58" fill="#739bb8" />
          <rect x="-3" y="2" width="8" height="54" fill="#c4e8fb" />
          <path d="M-5 28H8" stroke="#fff" strokeWidth="4" />
        </g>
      </defs>
      <rect x="0" y="4" width="820" height="440" rx="9" fill="#a68d72" />
      <rect x="0" y="0" width="820" height="436" rx="8" fill="#d3c5ad" />
      <rect x="8" y="8" width="804" height="420" fill={ref('parquet')} />
      <rect x="8" y="58" width="804" height="370" fill={ref('shade')} />
      <path d="M8 12H812V58H8Z" fill={ref('plaster')} />
      <path d="M8 53H812V64H8Z" fill="#9f8967" />
      <path d="M8 52H812" stroke="#c4ae8d" strokeWidth="5" />
      <path d="M4 429V4H816V429" fill="none" stroke="#faf6ea" strokeWidth="8" />
      {[94, 201, 308].map((y) => (
        <use key={y} href={'#' + uid + 'window'} x="7" y={y} />
      ))}
      {[true, false].map((left, i) => {
        const width = left ? divide - 14 : 806 - divide
        const board = Math.min(280, width - 22)
        return (
          <g
            key={i}
            className={art.facade}
            style={{ transform: 'translate(' + (left ? 8 : divide + 6) + 'px,0px)' }}
          >
            <g transform={'translate(' + width / 2 + ' 33)'}>
              <rect x={-board / 2} y="-22" width={board} height="47" rx="3" fill="#8e795d" />
              <rect
                x={-board / 2 + 3}
                y="-19"
                width={board - 6}
                height="40"
                rx="1"
                fill={left ? '#264f79' : '#205755'}
              />
              <path
                d={'M' + (-board / 2 + 3) + ' 20h' + (board - 6)}
                stroke="#f6dbad"
                strokeWidth="2"
              />
              {board > 120 && (
                <path
                  d={'M' + (-board / 2 + 14) + ' 17h13'}
                  stroke="#fcf6e9"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
              <text
                y="9"
                textAnchor="middle"
                fill="#fffdf5"
                fontSize="25"
                fontWeight="600"
                letterSpacing="2"
              >
                {left ? '一班' : '二班'}
              </text>
              {width > 378 && <use href={'#' + uid + 'clock'} x={board / 2 + 26} />}
              {width > 378 && <use href={'#' + uid + 'plant'} x={-width / 2 + 26} y="13" />}
            </g>
          </g>
        )
      })}
      <g className={art.facade} style={{ transform: 'translateX(' + divide + 'px)' }}>
        <path d="M0 61H19V427H0Z" fill="#6f5440" opacity=".13" />
        <path d="M-6 0H6V436H-6Z" fill="#c4ac88" />
        <path d="M-6 0H6V410H-6Z" fill="#faf6ea" />
        <path d="M6 5V432" stroke="#ab9574" strokeWidth="2" />
      </g>
      {desks.map((sprite, i) => {
        const x = 10 + Math.floor(i / 5) * 74 + (i < a ? 0 : 46)
        const y = 62 + (i % 5) * 70
        return (
          <g
            key={i}
            className={art.seat}
            style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}
          >
            <ellipse cx="44" cy="65" rx="32" ry="13" fill="#4c351d" opacity=".14" />
            <svg
              width="83"
              height="83"
              viewBox={(sprite % 3) * 512 + ' ' + Math.floor(sprite / 3) * 512 + ' 512 512'}
            >
              <use href={'#' + uid + 'desks'} />
            </svg>
          </g>
        )
      })}
    </svg>
  )
}

export function ClassSizeExperiment() {
  const [a, setA] = useState(10)
  const { b, byClass, byChild } = classMeans(a)
  return (
    <figure className={figure.lab + ' ' + art.room} aria-label="50 名学生，按班级和学生分别求平均">
      <Classroom a={a} />
      <div className={art.rail} style={{ marginInline: railInset }}>
        <LabRange
          partition
          label="一班人数"
          description={`一班 ${a} 人，二班 ${b} 人`}
          min={5}
          max={45}
          step={5}
          value={a}
          onChange={setA}
        />
      </div>
      <div className={art.counts}>
        <span>
          一班 <b>{a}</b> 人
        </span>
        <span>左右拖动分班</span>
        <span>
          二班 <b>{b}</b> 人
        </span>
      </div>
      <figcaption className={art.means} aria-live="polite" aria-atomic>
        {[byClass, byChild].map((mean, index) => {
          const weighted = index === 1
          const label = weighted ? '每人报一次' : '每班报一次'
          const divisor = weighted ? a + b : 2
          return (
            <div key={label} className={art.equation}>
              <span>
                {label}
                <small aria-hidden>共 {divisor} 份</small>
              </span>
              <span className="sr-only">
                一班 {weighted ? a : 1} 份回答，二班 {weighted ? b : 1} 份回答，平均
              </span>
              <span aria-hidden className={art.expression}>
                <span className={art.numerator}>
                  <span>
                    {a}
                    {weighted && <i> × {a}</i>}
                  </span>
                  {' + '}
                  <span>
                    {b}
                    {weighted && <i> × {b}</i>}
                  </span>
                </span>
                <span className={art.divideBy}>÷</span>
                <span>{divisor}</span>
              </span>
              <span aria-hidden>=</span>
              <span>
                <b className={weighted ? art.mark : undefined}>{mean}</b> 人
              </span>
            </div>
          )
        })}
      </figcaption>
    </figure>
  )
}
