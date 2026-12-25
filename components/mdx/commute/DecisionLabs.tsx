'use client'

import { useId, useState } from 'react'
import { RotateCcw, Check, X, Power, Usb } from 'lucide-react'
import { photoRound } from './perspectives'
import styles from './Commute.module.css'
import art from './PerspectiveLabs.module.css'
import print from './DecisionLabs.module.css'

const names = ['雪山', '海湾', '晚霞']
function Landscape({ id, rank }: { id: number; rank?: number }) {
  return (
    <>
      <span
        className={print.landscape}
        style={{ backgroundPosition: 'center ' + [0, 50, 100][id] + '%' }}
      />
      <span>
        {rank && <b>{rank} · </b>}
        {names[id]}
      </span>
    </>
  )
}

export function PhotoExperiment() {
  const [choices, setChoices] = useState<number[]>([])
  const { pair, possible } = photoRound(choices)
  const done = possible.length === 1
  const hint = done
    ? '三张照片的偏好顺序'
    : possible.length === 2
      ? '「' + names[choices[1]] + '」已是第一。再选出第二名。'
      : '两张旅行照，更喜欢哪张？'
  return (
    <figure className={styles.lab} aria-label="用两两比较给三张旅行照排序">
      <div className={art.head}>
        <b aria-live="polite">{hint}</b>
        <button
          className={print.reset}
          type="button"
          onClick={() => setChoices([])}
          aria-label="重新比较"
        >
          <RotateCcw aria-hidden size={15} />
          重来
        </button>
      </div>
      <div className={print.photos}>
        {done
          ? possible[0].map((id, i) => (
              <div key={id}>
                <Landscape id={id} rank={i + 1} />
              </div>
            ))
          : pair.map((id, i) => (
              <button key={i} type="button" onClick={() => setChoices([...choices, id])}>
                <Landscape id={id} />
              </button>
            ))}
      </div>
      <figcaption aria-live="polite" aria-atomic className={print.proof}>
        <span>
          已比较 <b>{choices.length} 次</b>
        </span>
        <span>
          剩余排法
          {Array.from({ length: choices.length + 1 }, (_, i) => (
            <span key={i}>
              {i > 0 && <span aria-hidden> → </span>}
              <b>{photoRound(choices.slice(0, i)).possible.length}</b>
            </span>
          ))}
          种
        </span>
      </figcaption>
    </figure>
  )
}

const parts = {
  file: [3, 28, 610, 548],
  desktop: [629, 38, 625, 555],
  printer: [6, 597, 613, 620],
  usb: [640, 686, 614, 514],
}

function Equipment({
  source,
  part,
  x,
  y,
  size,
}: {
  source: string
  part: keyof typeof parts
  x: number
  y: number
  size: number
}) {
  return (
    <svg
      x={x - size / 2}
      y={y - size / 2}
      width={size}
      height={size}
      viewBox={parts[part].join(' ')}
    >
      <use href={'#' + source} />
    </svg>
  )
}

function LinkPath({ d, active, usb = false }: { d: string; active: boolean; usb?: boolean }) {
  return (
    <g fill="none" strokeWidth="5" strokeLinecap="round">
      <path
        d={d}
        stroke={active ? (usb ? 'var(--aqua)' : 'var(--sea)') : 'var(--muted-line)'}
        strokeDasharray={active ? undefined : '6 11'}
      />
      {active && <path d={d} stroke="var(--figure)" pathLength="1" className={print.packet} />}
    </g>
  )
}

export function PrinterExperiment() {
  const [failed, setFailed] = useState(false)
  const [direct, setDirect] = useState(false)
  const source = useId()
  const note = failed
    ? direct
      ? '电脑仍然断开。文件经 U 盘到达 B，A 收不到。'
      : '打印机都完好，文件却一台也到不了。'
    : direct
      ? '现在 B 有两条路径，可以绕过共用电脑。'
      : '两台都能打印。两条路径共用同一台电脑。'
  return (
    <figure className={styles.lab} aria-label="电脑故障时，两台打印机还能不能收到 PDF 文件">
      <div className={art.head}>
        <b>从文件到打印机</b>
        <span aria-live="polite">
          可用 <strong>{failed ? (direct ? 1 : 0) : 2} / 2</strong> 台
        </span>
      </div>
      <svg className={print.routes} viewBox="0 0 720 372" aria-hidden>
        <defs>
          <image id={source} href="/static/images/commute/press.webp" width="1254" height="1254" />
        </defs>
        <LinkPath d="M134 146H245" active={!failed} />
        <LinkPath d="M387 146H430Q465 146 465 111V99Q465 67 498 67H560" active={!failed} />
        <LinkPath d="M430 146Q465 146 465 182V230Q465 258 495 258H560" active={!failed} />
        {direct && (
          <>
            <LinkPath d="M76 232V264Q76 298 110 298H268" active usb />
            <LinkPath d="M360 298H555" active usb />
            <Equipment source={source} part="usb" x={315} y={296} size={94} />
            <text x="315" y="362" fill="var(--aqua)">
              U 盘直印
            </text>
          </>
        )}
        <Equipment source={source} part="file" x={76} y={137} size={143} />
        <text x="76" y="222">
          PDF
        </text>
        <g className={print.node} data-offline={failed}>
          <Equipment source={source} part="desktop" x={315} y={139} size={168} />
        </g>
        {failed && (
          <g transform="translate(378 82)">
            <circle r="23" fill="var(--jam)" stroke="var(--figure)" strokeWidth="4" />
            <X x="-14" y="-14" size={28} color="var(--figure)" strokeWidth="3" />
          </g>
        )}
        <text x="315" y="243" fill={failed ? 'var(--jam)' : 'var(--ink)'}>
          {failed ? '电脑断开' : '店内电脑'}
        </text>
        {['A', 'B'].map((letter, i) => {
          const live = !failed || (i === 1 && direct)
          return (
            <g key={letter} transform={'translate(617 ' + (69 + 202 * i) + ')'}>
              <g className={print.node} data-offline={!live}>
                <Equipment source={source} part="printer" x={0} y={0} size={128} />
              </g>
              <text y="91">打印机 {letter}</text>
              {live && (
                <g transform="translate(52 -41)">
                  <circle r="18" strokeWidth="3" stroke="var(--figure)" fill="var(--aqua)" />
                  <Check x="-11" y="-11" size={22} color="var(--figure)" strokeWidth={3} />
                </g>
              )}
            </g>
          )
        })}
      </svg>
      <div className={print.switches}>
        <button className={art.step} type="button" onClick={() => setFailed(!failed)}>
          <Power size={16} aria-hidden />
          {failed ? '接回电脑' : '断开电脑'}
        </button>
        <button className={art.step} type="button" onClick={() => setDirect(!direct)}>
          <Usb size={17} aria-hidden />
          {direct ? '取消直印' : '让 B 支持 U 盘直印'}
        </button>
      </div>
      <figcaption aria-live="polite">{note}</figcaption>
    </figure>
  )
}
