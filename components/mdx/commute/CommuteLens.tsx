import type { ReactNode } from 'react'
import styles from './Commute.module.css'

const chapters = ['数学', '网络科学', '系统论', '运筹学', '计算机科学', '工程设计'] as const
type Lens = (typeof chapters)[number]
// Keep existing deep links when using the more specific discipline names.
const anchors: Partial<Record<Lens, string>> = { 网络科学: '网络学', 工程设计: '工程论' }

export default function CommuteLens({
  name,
  topic,
  question,
  children,
}: {
  name: Lens
  topic: string
  question: string
  children: ReactNode
}) {
  const split = question.indexOf('，') + 1
  return (
    <section className={styles.lens} id={anchors[name] ?? name} aria-label={name}>
      <div className={styles.chapterTitle}>
        <span className={styles.number} aria-hidden>
          {String(chapters.indexOf(name) + 1).padStart(2, '0')}
        </span>
        <h2>
          <span>
            {name} · {topic}
          </span>
          {question.slice(0, split)}
          <span className={styles.questionEnd}>{question.slice(split)}</span>
        </h2>
      </div>
      {children}
    </section>
  )
}
