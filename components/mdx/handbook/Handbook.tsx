'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { ArrowRight, X } from 'lucide-react'
import siteMetadata from '@/data/siteMetadata'
import { topics, useText } from './shared'
import matrix from './content/matrix.json'
import styles from './Handbook.module.css'

function Loading() {
  const t = useText()
  return (
    <p role="status" className={styles.note}>
      {t('正在加载…', 'Loading…')}
    </p>
  )
}

const Review = dynamic(() => import('./Review'), { loading: Loading })
const Practice = dynamic(() => import('./Practice'), { loading: Loading })
const Library = dynamic(() => import('./Library'), { loading: Loading })

const sections = [
  ['matrix', '能力矩阵', 'Matrix'],
  ['review', '自查清单', 'Checklist'],
  ['practice', '实践指南', 'Guides'],
  ['library', '开源与资料', 'Resources'],
]

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

// A folded sheet ruled in six rows and three columns, like the matrix below.
function Book() {
  return (
    <svg className={styles.book} viewBox="0 0 192 108" fill="none" aria-hidden="true">
      {[3, 2, 1, 0].map((i) => (
        <g key={i} transform={`translate(0 ${i * 4})`}>
          <path
            d="M96 29 Q62 4 12 15 L12 78 Q62 67 96 92 Q130 67 180 78 L180 15 Q130 4 96 29Z"
            fill="var(--paper)"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </g>
      ))}
      <path d="M96 29 Q130 4 180 15 L180 78 Q130 67 96 92Z" fill="currentColor" opacity=".07" />
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d="M12 15 Q62 4 96 29 Q130 4 180 15"
          transform={`translate(0 ${(i + 1) * 10.5})`}
          stroke="currentColor"
          opacity=".66"
        />
      ))}
      <path
        d="M43.56 11.667V74.667 M71.56 16.334V79.334 M120.44 16.334V79.334 M148.44 11.667V74.667"
        stroke="currentColor"
        opacity=".7"
      />
      <path d="M96 29V92" stroke="currentColor" strokeWidth="1.45" />
      <path
        d="M120.44 37.334 Q133.56 33 148.44 32.667 V43.167 Q133.56 43.5 120.44 47.834Z"
        fill="currentColor"
      />
    </svg>
  )
}

function Matrix() {
  const t = useText()
  const [active, setActive] = useState<number | null>(null)
  const selected = useRef<HTMLButtonElement>(null)
  const detail = useRef<HTMLTableRowElement>(null)
  useEffect(() => {
    if (
      active !== null &&
      detail.current &&
      detail.current.getBoundingClientRect().bottom > window.innerHeight
    ) {
      detail.current.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }, [active])
  function close() {
    selected.current?.focus({ preventScroll: true })
    setActive(null)
  }
  const columns = [
    t('场景', 'Scenario'),
    t('商业能力', 'Business'),
    t('软技能', 'People'),
    t('技术能力', 'Technical'),
  ]
  return (
    <>
      <table
        className={styles.matrix}
        aria-label={t('六个工作场景中的三类能力', 'Three skills across six work scenarios')}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close()
        }}
      >
        <colgroup>
          <col className={styles.scene} />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            {columns.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        {matrix.map((row, r) => {
          const cell =
            active !== null && Math.floor(active / 3) === r ? row.cells[active % 3] : undefined
          return (
            <tbody key={row.name[0]}>
              <tr>
                <th scope="row">{t(row.name)}</th>
                {row.cells.map((item, c) => {
                  const index = r * 3 + c
                  const open = active === index
                  return (
                    <td key={item.name[0]}>
                      <button
                        type="button"
                        ref={open ? selected : undefined}
                        onClick={(event) => {
                          event.currentTarget.focus({ preventScroll: true })
                          setActive(open ? null : index)
                        }}
                        aria-expanded={open}
                        aria-controls={open ? `example-${r}` : undefined}
                        aria-label={`${t(item.name)} · ${t(item.caption)}`}
                      >
                        <strong>{t(item.name)}</strong>
                        <span>{t(item.caption)}</span>
                      </button>
                    </td>
                  )
                })}
              </tr>
              {cell && (
                <tr ref={detail} id={`example-${r}`}>
                  <td colSpan={4}>
                    <div className={styles.example}>
                      <button
                        type="button"
                        className={styles.close}
                        onClick={close}
                        aria-label={t('收起案例', 'Close example')}
                      >
                        <X size={17} />
                      </button>
                      <h2>{t(cell.caption)}</h2>
                      <p>{t(cell.example)}</p>
                      <a href={`#review/${cell.items.join('+')}`}>
                        {t(
                          `查看相关的 ${cell.items.length} 项检查`,
                          `See ${cell.items.length} related checks`
                        )}
                        <ArrowRight size={15} />
                      </a>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          )
        })}
      </table>
      <div className={styles.topics}>
        <h2>{t('技术专题', 'Topics')}</h2>
        <div>
          {topics.map((topic) => (
            <a key={topic.id} href={`#review/${topic.id}`}>
              {t(topic.name)}
            </a>
          ))}
        </div>
      </div>
      <div className={styles.shortcuts}>
        <a href="#review/first">
          {t('先查这 12 项', 'Start with 12 checks')} <ArrowRight size={15} />
        </a>
        <a href="#practice/N2">
          {t('测算办公网容量', 'Size an office network')} <ArrowRight size={15} />
        </a>
      </div>
    </>
  )
}

export default function Handbook() {
  const t = useText()
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => ''
  )
  const [route, param = ''] = hash.split('/')
  const section = sections.some(([id]) => id === route) ? route : 'matrix'
  const heading = useRef<HTMLHeadingElement>(null)
  const title = t('技术能力矩阵手册', 'Technical Capability Matrix Handbook')
  useEffect(() => {
    document.title = `${title} | ${siteMetadata.title}`
  }, [title])
  useEffect(() => {
    if (!hash) return
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash])
  return (
    <div className={styles.reader}>
      <header className={styles.cover}>
        <div>
          <h1 ref={heading} id="handbook-title" tabIndex={-1}>
            {title}
          </h1>
          <p>
            {t(
              '一家 100 人的软件公司，技术负责人在这六个场景里要做哪些取舍？',
              'Six situations an engineering lead faces at a 100-person software company.'
            )}
            {section === 'matrix' && (
              <span className={styles.mobileHint}>
                {t('点选能力，查看实例。', ' Tap a skill for an example.')}
              </span>
            )}
          </p>
        </div>
        <Book />
      </header>
      <nav className={styles.nav} aria-label={t('手册目录', 'Handbook chapters')}>
        {sections.map(([id, zh, en]) => (
          <a key={id} href={`#${id}`} aria-current={section === id ? 'page' : undefined}>
            {t(zh, en)}
          </a>
        ))}
        {section === 'matrix' && (
          <span>{t('点选能力，查看实例', 'Choose a skill for an example')}</span>
        )}
      </nav>
      {section === 'review' ? (
        <Review key={param} scope={param} />
      ) : section === 'practice' ? (
        <Practice key={param} chapter={param} />
      ) : section === 'library' ? (
        <Library key={param} section={param} />
      ) : (
        <Matrix />
      )}
    </div>
  )
}
