import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { inputs, capacity, smallOffice, largeOffice, type Office } from './capacity'
import { useText } from './shared'
import s from './Handbook.module.css'

function Results({ v }: { v: Office }) {
  const t = useText()
  const r = capacity(v)
  if (r.error === 'range') {
    const [, zh, en] = inputs.find((i) => i[0] === r.key)!
    return (
      <p role="alert" className={s.warning}>
        {t(
          `请检查“${zh}”，允许范围为 ${r.min} 至 ${r.max}，步长为 ${r.step}。`,
          `Check “${en}”. Enter ${r.min} to ${r.max} in steps of ${r.step}.`
        )}
      </p>
    )
  }
  if (r.error === 'video')
    return (
      <p role="alert" className={s.warning}>
        {t(
          `同时视频人数不能超过忙时活跃人数（${r.active} 人）。`,
          `Video participants cannot exceed the ${r.active} active people.`
        )}
      </p>
    )
  const fmt = (n: number) => Number(n.toFixed(2)).toLocaleString('en-US')
  const delta = (n: number) =>
    n < 0
      ? t(`缺 ${fmt(-n)} Mb/s`, `short by ${fmt(-n)} Mb/s`)
      : t(`余 ${fmt(n)} Mb/s`, `has ${fmt(n)} Mb/s spare`)
  const rows = [
    [
      t('所需下行', 'Downstream'),
      `${fmt(r.needDown)} Mb/s`,
      t(`负载 ${fmt(r.down)} Mb/s`, `${fmt(r.down)} Mb/s in use`),
    ],
    [
      t('所需上行', 'Upstream'),
      `${fmt(r.needUp)} Mb/s`,
      t(`负载 ${fmt(r.up)} Mb/s`, `${fmt(r.up)} Mb/s in use`),
    ],
    [
      t('无线 AP 下限', 'Minimum APs'),
      fmt(r.aps),
      t(`${r.devices} 台无线设备`, `${r.devices} wireless devices`),
    ],
    [
      t('接入交换机下限', 'Minimum switches'),
      fmt(r.switches),
      t(`含预留共 ${r.ports} 口`, `${r.ports} ports incl. reserve`),
    ],
    [
      t('PoE 总功率下限', 'Minimum PoE budget'),
      `${fmt(r.watts)} W`,
      t('仍需逐台复核', 'Check each switch'),
    ],
    [
      t('上联超订比', 'Oversubscription'),
      `${r.ratio}∶1`,
      r.afterLoss
        ? t(`断一条后 ${r.afterLoss}∶1`, `After one loss ${r.afterLoss}∶1`)
        : t('无备用上联', 'No spare uplink'),
    ],
  ]
  return (
    <>
      <dl className={s.results}>
        {rows.map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
            <dd>{note}</dd>
          </div>
        ))}
      </dl>
      <p className={r.needDown > v.wanD || r.needUp > v.wanU ? s.warning : s.note}>
        {t(
          `按 ${v.goal}% 目标利用率，现有线路下行${delta(v.wanD - r.needDown)}，上行${delta(v.wanU - r.needUp)}。`,
          `At ${v.goal}% utilization, downstream ${v.wanD < r.needDown ? 'is ' : ''}${delta(v.wanD - r.needDown)}. Upstream ${v.wanU < r.needUp ? 'is ' : ''}${delta(v.wanU - r.needUp)}.`
        )}
      </p>
      <p className={s.note}>
        {t(
          `忙时 ${r.active} 人，其中 ${v.meet} 人开视频。按当前预留和固定设备，上述交换机最多支持 ${r.maxDesks} 个有线工位，另需校验楼层、冗余和供电。`,
          `${r.active} people are active, including ${v.meet} in meetings. With this reserve and fixed equipment the port budget covers up to ${r.maxDesks} wired desks. Check floors, redundancy and power separately.`
        )}
      </p>
    </>
  )
}

export default function Calculator() {
  const [v, setV] = useState<Office>(smallOffice)
  const t = useText()
  const fields = (start: number, end?: number) => (
    <div className={s.fields}>
      {inputs.slice(start, end).map(([key, zh, en, , min, max = 1e6, step = 1]) => (
        <label key={key}>
          {t(zh, en)}
          <input
            required
            type="number"
            min={min}
            max={max}
            step={step}
            value={Number.isNaN(v[key]) ? '' : v[key]}
            onChange={(event) => setV({ ...v, [key]: event.target.valueAsNumber })}
          />
        </label>
      ))}
    </div>
  )
  return (
    <div className={s.calc}>
      <div className={s.presets}>
        <span>{t('重置参数', 'Reset inputs')}</span>
        <button onClick={() => setV(smallOffice)}>{t('100 人示例', '100 people')}</button>
        <button onClick={() => setV(largeOffice)}>{t('200 人示例', '200 people')}</button>
      </div>
      {fields(0, 8)}
      <details className={s.more}>
        <summary>
          {t('线路与人均带宽 (Mb/s)', 'Internet and per-user traffic (Mb/s)')}
          <ChevronDown size={16} />
        </summary>
        {fields(8, 16)}
      </details>
      <details className={s.more}>
        <summary>
          {t('无线密度、供电与交换机', 'Wi-Fi, power and switches')}
          <ChevronDown size={16} />
        </summary>
        {fields(16)}
      </details>
      <div aria-live="polite">
        <Results v={v} />
      </div>
    </div>
  )
}
