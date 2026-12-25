import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/components/common/useLanguage'
import guides from './content/guides.json'
import network from './content/network.json'
import projects from './content/projects.json'
import sources from './content/sources.json'
import Calculator from './Calculator'
import { useText } from './shared'
import s from './Handbook.module.css'

const sections = [
  ['R', '首轮自查与 90 天计划', 'The first 90 days'],
  ['N', '办公网络与远程接入', 'Office networks and remote access'],
  ['C', '架构与交付案例', 'Architecture and delivery cases'],
  ['P', '开源项目实践', 'Open-source pilots'],
  ['J', '技术负责人的日常决策', 'Engineering leadership decisions'],
  ['M', '经营与复盘', 'Business reviews'],
]

function NetworkTables({ zones }: { zones: boolean }) {
  const t = useText()
  const { isZh } = useLanguage()
  const lang = isZh ? 0 : 1
  const columns = zones
    ? [t('区域', 'Zone'), t('IPv4 网段', 'IPv4 subnet'), t('主机数', 'Hosts'), t('说明', 'Notes')]
    : [
        t('来源', 'From'),
        t('目标', 'To'),
        t('协议', 'Service'),
        t('策略', 'Policy'),
        t('说明', 'Notes'),
      ]
  const rows = zones ? network.zones[lang] : network.flows[lang]
  return (
    <table className={s.network}>
      <caption>
        {zones ? t('示例地址表', 'Sample address plan') : t('示例访问规则', 'Sample traffic rules')}
      </caption>
      <thead>
        <tr>
          {columns.map((label) => (
            <th key={label} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} data-label={columns[j]}>
                {Array.isArray(cell) ? cell.join(' · ') : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function Practice({ chapter }: { chapter: string }) {
  const t = useText()
  const { isZh } = useLanguage()
  const guide = guides.find((g) => g.id === chapter)
  if (!guide)
    return (
      <div className={s.index}>
        {sections.map(([prefix, zh, en]) => (
          <section key={prefix}>
            <h2>{t(zh, en)}</h2>
            <div>
              {guides
                .filter((g) => g.id.startsWith(prefix))
                .map((g) => (
                  <a key={g.id} href={`#practice/${g.id}`}>
                    {t(g.name)}
                    <ArrowRight size={15} />
                  </a>
                ))}
            </div>
          </section>
        ))}
      </div>
    )
  const next = guides[guides.indexOf(guide) + 1]
  return (
    <section className={s.chapter}>
      <a href="#practice">
        <ArrowLeft size={15} />
        {t('指南目录', 'All guides')}
      </a>
      <h2>{t(guide.name)}</h2>
      <p className={s.lead}>{t(guide.intro)}</p>
      {chapter === 'N2' && (
        <>
          <Calculator />
          <h3 className={s.subhead}>
            {t('算例说明 · 100 人办公室', 'Worked example · 100 people')}
          </h3>
        </>
      )}
      {guide.steps[isZh ? 0 : 1].map(([title, body], i) => (
        <section key={i} className={s.step}>
          <h3>{title}</h3>
          <p>{body}</p>
        </section>
      ))}
      {(chapter === 'N3' || chapter === 'N4') && <NetworkTables zones={chapter === 'N3'} />}
      {guide.tools.length > 0 && (
        <div className={s.links}>
          {guide.tools.map((key) => (
            <a key={key} href={`#library/${key}`}>
              {projects.find((p) => p.key === key)?.name}
              <ArrowRight size={14} />
            </a>
          ))}
        </div>
      )}
      {guide.refs.length > 0 && (
        <div className={s.citations}>
          {guide.refs.map((key) => {
            const ref = sources.find((source) => source.key === key)!
            return (
              <a key={key} href={ref.url} target="_blank" rel="noreferrer">
                {t(ref.name)}
                <ArrowUpRight size={14} />
              </a>
            )
          })}
        </div>
      )}
      <div className={s.shortcuts}>
        <a href={`#review/${chapter === 'R1' ? 'first' : guide.items.join('+')}`}>
          {t(`查看 ${guide.items.length} 项检查`, `View ${guide.items.length} checks`)}{' '}
          <ArrowRight size={15} />
        </a>
        {next && (
          <a href={`#practice/${next.id}`}>
            {t(next.name)} <ArrowRight size={15} />
          </a>
        )}
      </div>
    </section>
  )
}
