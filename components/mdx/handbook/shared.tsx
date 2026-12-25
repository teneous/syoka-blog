import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLanguage } from '@/components/common/useLanguage'
import styles from './Handbook.module.css'

export function useText() {
  const { isZh } = useLanguage()
  return (zh: string | string[], en = '') => (Array.isArray(zh) ? zh[isZh ? 0 : 1] : isZh ? zh : en)
}

export const topics = [
  { id: 'office', name: ['办公网络', 'Networks'], domains: ['B1', 'B2', 'B3', 'B4'] },
  { id: 'security', name: ['安全', 'Security'], domains: ['C1', 'C2', 'C3', 'C4', 'C5'] },
  { id: 'cloud', name: ['云与架构', 'Cloud'], domains: ['D1', 'D2', 'D3', 'D4', 'E1'] },
  { id: 'apps', name: ['前后端', 'Applications'], domains: ['E2', 'E3', 'E4', 'E5'] },
  { id: 'data', name: ['数据', 'Data'], domains: ['F1', 'F2', 'F3'] },
  { id: 'ai', name: ['AI', 'AI'], domains: ['F4', 'G15'] },
  { id: 'delivery', name: ['研发交付', 'Delivery'], domains: ['G1', 'G2', 'G3', 'G4'] },
  { id: 'ops', name: ['运维与灾备', 'Operations'], domains: ['H1', 'H2', 'H3', 'H4'] },
]

export function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <label className={styles.select}>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
      <ChevronDown size={16} strokeWidth={1.7} aria-hidden />
    </label>
  )
}
