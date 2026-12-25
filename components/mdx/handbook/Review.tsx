import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Download, Search } from 'lucide-react'
import checks from './content/checks.json'
import projects from './content/projects.json'
import sources from './content/sources.json'
import { Select, topics, useText } from './shared'
import s from './Handbook.module.css'

const statuses = [
  ['待核验', 'Unreviewed'],
  ['缺失', 'Missing'],
  ['部分落实', 'Partial'],
  ['已验证', 'Verified'],
  ['不适用', 'N/A'],
]
const storageKey = 'syoka.capability-matrix.review.v1'
type Marks = Record<string, number>
const tools = new Map(projects.map((tool) => [tool.key, tool]))
const refs = new Map(sources.map((source) => [source.key, source]))
const domains = checks.groups.flatMap((g) => g.domains)
const allIds = new Set(domains.flatMap((d) => d.items.map((x) => x.id)))

function exportCsv(rows: string[][]) {
  const csv = rows
    .map((row) => row.map((v) => `"${v.replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const link = document.createElement('a')
  link.download = 'capability-review.csv'
  link.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export default function Review({ scope }: { scope: string }) {
  const t = useText()
  const [marks, setMarks] = useState<Marks>({})
  const [canSave, setCanSave] = useState(true)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')
  const [priority, setPriority] = useState('')
  const [status, setStatus] = useState('')
  const topic = topics.find((topic) => topic.id === scope)
  const ids = scope === 'first' ? checks.first : scope.split('+').filter((id) => allIds.has(id))
  const scoped = topic || ids.length > 0
  const search = query.trim().toLowerCase()
  const filtered = Boolean(group || status || priority || search)
  const matches = domains.flatMap((d) => {
    if (group && !d.id.startsWith(group)) return []
    const items = d.items.filter((x) => {
      if (ids.length && !ids.includes(x.id)) return false
      if (topic && !topic.domains.some((key) => x.id.startsWith(key))) return false
      if (priority && priority !== x.p) return false
      if (status && String(marks[x.id] ?? 0) !== status) return false
      return (
        !search ||
        [
          x.id,
          ...x.name,
          ...x.action,
          ...x.proof,
          ...d.name,
          ...x.tools.map((k) => tools.get(k)?.name),
        ]
          .join(' ')
          .toLowerCase()
          .includes(search)
      )
    })
    return items.length ? [{ ...d, items }] : []
  })
  const items = matches.flatMap((d) => d.items)
  const verified = items.filter((x) => marks[x.id] === 3).length
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '{}')
      setMarks(
        Object.fromEntries(
          Object.entries(stored).filter(
            ([key, v]) => allIds.has(key) && typeof v === 'number' && statuses[v]
          )
        ) as Marks
      )
    } catch {
      setCanSave(false)
    }
  }, [])
  function mark(id: string, value: string) {
    const next = { ...marks, [id]: Number(value) }
    setMarks(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setCanSave(false)
    }
  }
  function reset() {
    setGroup('')
    setQuery('')
    setStatus('')
    setPriority('')
  }
  function download() {
    exportCsv([
      [
        t('编号', 'ID'),
        t('领域', 'Domain'),
        t('检查项', 'Check'),
        t('优先级', 'Priority'),
        t('状态', 'Status'),
        t('责任人', 'Owner'),
        t('复核频率', 'Cadence'),
        t('行动', 'Action'),
        t('验收证据', 'Evidence'),
        t('开源项目', 'Projects'),
      ],
      ...matches.flatMap((d) =>
        d.items.map((x) => [
          x.id,
          t(d.name),
          t(x.name),
          x.p,
          t(statuses[marks[x.id] ?? 0]),
          t(d.owner),
          t(d.freq),
          t(x.action),
          t(x.proof),
          x.tools.map((k) => tools.get(k)?.name).join(', '),
        ])
      ),
    ])
  }
  return (
    <>
      <div className={s.sectionTitle}>
        <h2>
          {topic
            ? t(topic.name)
            : scope === 'first'
              ? t('首轮自查', 'First review')
              : ids.length
                ? t('相关检查项', 'Related checks')
                : t('全部检查项', 'All checks')}
        </h2>
        {scoped ? (
          <a href="#review">
            {t('查看全部', 'All checks')}
            <ArrowRight size={15} />
          </a>
        ) : (
          <a href="#review/first">
            {t('先查这 12 项', 'Start with 12 checks')}
            <ArrowRight size={15} />
          </a>
        )}
      </div>
      <p className={s.note}>
        {t(
          'P0 优先核验，P1 常规建设，P2 按需评估。自评只保存在当前浏览器。',
          'P0 comes first, P1 is routine work and P2 depends on context. Ratings stay in this browser.'
        )}{' '}
        <a href="#practice/R6">{t('自评方法', 'How to assess')}</a>
      </p>
      {!canSave && (
        <p role="alert">
          {t(
            '浏览器存储不可用，离开前请导出自评。',
            'Storage unavailable. Export your ratings before leaving.'
          )}
        </p>
      )}
      {scope === 'office' && (
        <p className={s.inline}>
          <a href="#practice/N2">
            {t('测算交换机、无线与带宽', 'Estimate switches, Wi-Fi and bandwidth')}
            <ArrowRight size={15} />
          </a>
        </p>
      )}
      <div className={s.filters}>
        <label className={s.search}>
          <Search size={17} />
          <input
            type="search"
            aria-label={t('搜索检查项', 'Search checks')}
            placeholder={t('搜编号、证据或项目', 'Find a check, tool or ID')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {!scoped && (
          <Select label={t('领域', 'Area')} value={group} onChange={setGroup}>
            <option value="">{t('全部领域', 'All areas')}</option>
            {checks.groups.map((g) => (
              <option value={g.id} key={g.id}>
                {t(g.name)}
              </option>
            ))}
          </Select>
        )}
        <Select label={t('优先级', 'Priority')} value={priority} onChange={setPriority}>
          <option value="">{t('全部优先级', 'All priorities')}</option>
          {['P0', 'P1', 'P2'].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Select label={t('自评状态', 'Rating')} value={status} onChange={setStatus}>
          <option value="">{t('全部状态', 'All ratings')}</option>
          {statuses.map((label, i) => (
            <option key={i} value={i}>
              {t(label)}
            </option>
          ))}
        </Select>
      </div>
      <div className={s.stats}>
        <span aria-live="polite">
          {t(
            `${items.length} 项 · 已验证 ${verified} 项`,
            `${items.length} checks · ${verified} verified`
          )}
        </span>
        {filtered && <button onClick={reset}>{t('重置筛选', 'Clear filters')}</button>}
        <button onClick={download} disabled={!items.length}>
          <Download size={15} />
          {t('导出 CSV', 'Export CSV')}
        </button>
      </div>
      {!items.length && (
        <p role="status" className={s.empty}>
          {t(
            '没有匹配的检查项，请更换关键词或重置筛选。',
            'No checks found. Try another term or clear the filters.'
          )}
        </p>
      )}
      {matches.map((d) => (
        <details
          key={d.id}
          className={s.domain}
          open={Boolean(ids.length || search || matches.length === 1)}
        >
          <summary>
            <span className={s.code}>{d.id}</span>
            <h3>{t(d.name)}</h3>
            <span className={s.count}>{t(`${d.items.length} 项`, `${d.items.length}`)}</span>
            <ChevronDown size={17} />
          </summary>
          <div className={s.context}>
            <strong>
              {t(d.owner)} · {t(d.freq)}
            </strong>
            <p>
              <span className="mr-2">{t('关注指标', 'Metric')}</span> {t(d.metric)}
            </p>
          </div>
          {d.items.map((x) => (
            <section key={x.id} className={s.check}>
              <div>
                <span className={s.code}>
                  {x.id} · {x.p}
                </span>
                <h4>{t(x.name)}</h4>
                <p>{t(x.action)}</p>
                <p>
                  <b className="mr-2">{t('验收证据', 'Evidence')}</b> {t(x.proof)}
                </p>
                <div className={s.links}>
                  {x.tools.map((k) => (
                    <a href={`#library/${k}`} key={k}>
                      {tools.get(k)?.name}
                      <ArrowRight size={13} />
                    </a>
                  ))}
                </div>
              </div>
              <Select
                label={`${x.id} ${t('自评', 'Rating')}`}
                value={String(marks[x.id] ?? 0)}
                onChange={(v) => mark(x.id, v)}
              >
                {statuses.map((label, i) => (
                  <option key={i} value={i}>
                    {t(label)}
                  </option>
                ))}
              </Select>
            </section>
          ))}
          <div className={s.citations}>
            {d.refs.map((k) => (
              <a href={refs.get(k)?.url} target="_blank" rel="noreferrer" key={k}>
                {t(refs.get(k)!.name)}
                <ArrowUpRight size={13} />
              </a>
            ))}
          </div>
        </details>
      ))}
    </>
  )
}
