import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import projects from './content/projects.json'
import sources from './content/sources.json'
import checks from './content/checks.json'
import { Select, useText } from './shared'
import s from './Handbook.module.css'

export default function Library({ section }: { section: string }) {
  const t = useText()
  const [query, setQuery] = useState('')
  const [area, setArea] = useState('')
  const sourceList = section === 'sources'
  const current = projects.find((x) => x.key === section)
  const term = query.trim().toLowerCase()
  const entries = projects.filter((x) =>
    current
      ? x === current
      : (!area || x.group === area) &&
        [x.name, ...x.use, ...x.limit, x.license, ...x.items].join(' ').toLowerCase().includes(term)
  )
  const reading = sources.filter(
    (x) =>
      (!area || x.domains.some((id) => id.startsWith(area))) &&
      [x.key, ...x.name, ...x.domains].join(' ').toLowerCase().includes(term)
  )
  const count = sourceList ? reading.length : entries.length
  return (
    <>
      <div className={s.sectionTitle}>
        <h2>
          {current
            ? current.name
            : sourceList
              ? t('参考资料', 'Further reading')
              : t('开源项目', 'Open-source projects')}
        </h2>
        <a href={current || sourceList ? '#library' : '#library/sources'}>
          {current || sourceList ? t('全部项目', 'All projects') : t('参考资料', 'Further reading')}
          <ArrowRight size={15} />
        </a>
      </div>
      {!sourceList && (
        <p className={s.note}>
          {t(
            '先选一个问题做小范围试验。采用前请在项目仓库核对具体版本、许可证和维护状态。',
            'Start with a small trial. Check the release, licence and maintenance status in the project repository.'
          )}{' '}
          <a href="#practice/C6">{t('如何选型', 'How to evaluate a project')}</a>
        </p>
      )}
      {!current && (
        <>
          <div className={s.libraryFilters}>
            <label className={s.search}>
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label={t('搜索资料', 'Search resources')}
                placeholder={
                  sourceList
                    ? t('搜标题或标准编号', 'Find a title or standard')
                    : t('搜项目、用途或编号', 'Find a project, purpose or ID')
                }
              />
            </label>
            <Select label={t('领域', 'Area')} value={area} onChange={setArea}>
              <option value="">{t('全部领域', 'All areas')}</option>
              {checks.groups.map((g) => (
                <option value={g.id} key={g.id}>
                  {t(g.name)}
                </option>
              ))}
            </Select>
          </div>
          <div className={s.stats}>
            <span aria-live="polite">{t(`共 ${count} 项`, `${count} results`)}</span>
            {(query || area) && (
              <button
                onClick={() => {
                  setQuery('')
                  setArea('')
                }}
              >
                {t('重置筛选', 'Clear filters')}
              </button>
            )}
          </div>
        </>
      )}
      {count === 0 && (
        <p className={s.empty} role="status">
          {t(
            '没有匹配的资料，请换个关键词或领域。',
            'Nothing found. Try a different search or area.'
          )}
        </p>
      )}
      {sourceList
        ? reading.map((x) => (
            <div className={s.source} key={x.key}>
              <a href={x.url} target="_blank" rel="noreferrer">
                {t(x.name)} <ArrowUpRight size={15} />
              </a>
              <span className={s.code}>{x.domains.join(' · ')}</span>
            </div>
          ))
        : entries.map((x) => (
            <section className={s.project} key={x.key}>
              <div>
                <h3>
                  <a href={x.url} rel="noreferrer" target="_blank">
                    {x.name} <ArrowUpRight size={15} />
                  </a>
                </h3>
                <span className={s.code}>{x.license}</span>
              </div>
              <div>
                <p>{t(x.use)}</p>
                <p className={s.note}>{t(x.limit)}</p>
                <div className={s.links}>
                  <a href={`#review/${x.items.join('+')}`}>
                    {t(`相关检查 ${x.items.length} 项`, `Related checks (${x.items.length})`)}{' '}
                    <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </section>
          ))}
    </>
  )
}
