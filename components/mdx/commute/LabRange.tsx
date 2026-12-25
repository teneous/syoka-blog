import { MoveHorizontal } from 'lucide-react'
import styles from './LabRange.module.css'

type Props = {
  label: string
  description: string
  min: number
  max: number
  value: number
  step?: number
  partition?: boolean
  onChange: (value: number) => void
}

// The visual rail runs from the centre of the first stop to the centre of the
// last. Extend the actual range by one thumb to keep pointer positions exact.
export default function LabRange({
  label,
  description,
  min,
  max,
  value,
  step = 1,
  partition = false,
  onChange,
}: Props) {
  const ratio = (value - min) / (max - min)
  const steps = (max - min) / step
  return (
    <span className={styles.range} data-partition={partition}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={description}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
      <span aria-hidden className={styles.rail}>
        <span className={styles.fill} style={{ transform: `scaleX(${ratio})` }} />
        {Array.from({ length: steps + 1 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <span
        aria-hidden
        className={styles.handle}
        style={{ transform: `translateX(${100 * ratio}cqw)` }}
      >
        <span>
          <MoveHorizontal size={21} strokeWidth={2} />
        </span>
      </span>
    </span>
  )
}
