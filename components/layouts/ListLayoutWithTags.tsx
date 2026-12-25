'use client'

import { useMemo, useState, useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import { ArrowRight, Search, X } from 'lucide-react'
import Link from '@/components/common/Link'
import { useLanguage } from '@/components/common/useLanguage'
import { matchesPostCopy, postCopy } from '@/components/blog/postCopy'

interface PaginationProps {
  totalPages: number
  currentPage: number
}

interface ListLayoutProps {
  posts: CoreContent<Blog>[]
  title?: string
  initialDisplayPosts?: CoreContent<Blog>[]
  pagination?: PaginationProps
}

const copy = {
  en: {
    kicker: 'Writing',
    title: 'Notes',
    subtitle:
      'Public thinking on AI agents, system architecture, alignment, AI infrastructure, and engineering practice.',
    count: (n: number) => `${n} ${n === 1 ? 'post' : 'posts'}`,
    searchPlaceholder: 'Filter by title, summary, or tag...',
    allTags: 'All',
    readMore: 'Read',
    interactive: 'Interactive',
    handbook: 'Handbook',
    openDemo: 'Open demo',
    minRead: (m: number) => `${m} min read`,
    empty: 'No matching articles found.',
    clearFilter: 'Reset filters',
    prev: 'Previous',
    next: 'Next',
    yearCount: (n: number) => `${n}`,
  },
  zh: {
    kicker: 'Writing',
    title: '文章笔记',
    subtitle: '关于 AI Agent、系统架构、对齐评估、AI 基建与工程实践的长期思考与一手译述。',
    count: (n: number) => `共 ${n} 篇`,
    searchPlaceholder: '按标题、摘要或标签筛选（如：Claude、Agent、对齐、MCP）...',
    allTags: '全部',
    readMore: '阅读全文',
    interactive: '交互图解',
    handbook: '手册',
    openDemo: '打开演示',
    minRead: (m: number) => `约 ${m} 分钟`,
    empty: '没有找到匹配的文章，试试切换标签或清空关键词。',
    clearFilter: '重置筛选',
    prev: '上一页',
    next: '下一页',
    yearCount: (n: number) => `${n} 篇`,
  },
}

function formatShortDate(dateStr: string) {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 10)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getReadingMinutes(post: CoreContent<Blog>): number {
  const rt = post.readingTime as { minutes?: number } | undefined
  return Math.max(1, Math.round(rt?.minutes ?? 5))
}

function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const { language } = useLanguage()
  const t = copy[language]
  const basePath = pathname.split('/')[1]
  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages

  return (
    <div className="mt-14 flex items-center justify-between border-t border-gray-200/80 pt-6 text-sm dark:border-white/[0.08]">
      <div className="flex-1">
        {prevPage ? (
          <Link
            href={currentPage - 1 === 1 ? `/${basePath}/` : `/${basePath}/page/${currentPage - 1}`}
            rel="prev"
            className="text-gray-600 transition-colors hover:text-violet-600 dark:text-gray-400 dark:hover:text-indigo-400"
          >
            ← {t.prev}
          </Link>
        ) : (
          <span className="text-gray-300 dark:text-gray-700">← {t.prev}</span>
        )}
      </div>
      <span className="font-mono text-xs text-gray-500 tabular-nums dark:text-gray-500">
        {currentPage} / {totalPages}
      </span>
      <div className="flex-1 text-right">
        {nextPage ? (
          <Link
            href={`/${basePath}/page/${currentPage + 1}`}
            rel="next"
            className="text-gray-600 transition-colors hover:text-violet-600 dark:text-gray-400 dark:hover:text-indigo-400"
          >
            {t.next} →
          </Link>
        ) : (
          <span className="text-gray-300 dark:text-gray-700">{t.next} →</span>
        )}
      </div>
    </div>
  )
}

export default function ListLayout({
  posts,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const { language } = useLanguage()
  const t = copy[language]
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const urlTag = searchParams.get('tag') || ''
  const [selectedTag, setSelectedTag] = useState(urlTag)
  const [searchValue, setSearchValue] = useState('')

  useEffect(() => {
    setSelectedTag(urlTag)
  }, [urlTag])

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const post of posts) {
      for (const tag of post.tags || []) {
        counts.set(tag, (counts.get(tag) || 0) + 1)
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])
  }, [posts])

  const isFiltering = Boolean(selectedTag || searchValue.trim())

  const filteredPosts = useMemo(() => {
    const base = isFiltering || initialDisplayPosts.length === 0 ? posts : initialDisplayPosts
    const query = searchValue.trim().toLowerCase()

    return base.filter((post) => {
      const matchesTag =
        !selectedTag ||
        (post.tags || []).some((tag) => tag.toLowerCase() === selectedTag.toLowerCase())
      const matchesQuery =
        !query ||
        matchesPostCopy(post, query) ||
        (post.tags || []).some((tag) => tag.toLowerCase().includes(query))
      return matchesTag && matchesQuery
    })
  }, [posts, initialDisplayPosts, isFiltering, selectedTag, searchValue])

  const groupedByYear = useMemo(() => {
    const groups = new Map<string, CoreContent<Blog>[]>()
    for (const post of filteredPosts) {
      const year = String(new Date(post.date).getFullYear() || post.date.slice(0, 4))
      const bucket = groups.get(year) || []
      bucket.push(post)
      groups.set(year, bucket)
    }
    return Array.from(groups.entries()).sort((a, b) => Number(b[0]) - Number(a[0]))
  }, [filteredPosts])

  const handleSelectTag = (tag: string) => {
    const nextTag = selectedTag.toLowerCase() === tag.toLowerCase() ? '' : tag
    setSelectedTag(nextTag)
    const params = new URLSearchParams(searchParams.toString())
    if (nextTag) {
      params.set('tag', nextTag)
    } else {
      params.delete('tag')
    }
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  return (
    <div className="mx-auto max-w-4xl py-12 sm:py-16">
      {/* Header */}
      <header className="border-b border-gray-200/80 pb-8 dark:border-white/[0.08]">
        <span className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.26em] text-gray-500 uppercase dark:text-gray-500">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-600 dark:bg-indigo-400" />
          {t.kicker}
        </span>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-display text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl dark:text-white">
            {t.title}
          </h1>
          <span className="font-mono text-xs text-gray-500 tabular-nums dark:text-gray-500">
            {t.count(filteredPosts.length)}
          </span>
        </div>
        <p className="mt-3 max-w-2xl text-[0.95rem] leading-8 text-gray-600 dark:text-gray-400">
          {t.subtitle}
        </p>

        {/* Search & Tag Filter */}
        <div className="mt-6 space-y-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full rounded-xl border border-gray-200/90 bg-gray-50/70 py-2.5 pr-9 pl-10 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-400 focus:bg-white focus:ring-0 focus:outline-none dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-indigo-400/60 dark:focus:bg-white/[0.05]"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-gray-400 transition-colors hover:text-gray-700 dark:hover:text-gray-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {tagCounts.length > 0 && (
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleSelectTag('')}
                className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  !selectedTag
                    ? 'border-violet-600/30 bg-violet-600/[0.08] text-violet-700 dark:border-indigo-400/40 dark:bg-indigo-400/15 dark:text-indigo-300'
                    : 'border-gray-200/80 bg-transparent text-gray-600 hover:border-gray-300 hover:text-gray-950 dark:border-white/[0.08] dark:text-gray-400 dark:hover:border-white/20 dark:hover:text-gray-200'
                }`}
              >
                {t.allTags}
              </button>
              {tagCounts.slice(0, 12).map(([tag, count]) => {
                const active = selectedTag.toLowerCase() === tag.toLowerCase()
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleSelectTag(tag)}
                    className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 font-mono text-xs transition-colors ${
                      active
                        ? 'border-violet-600/30 bg-violet-600/[0.08] font-medium text-violet-700 dark:border-indigo-400/40 dark:bg-indigo-400/15 dark:text-indigo-300'
                        : 'border-gray-200/80 bg-transparent text-gray-600 hover:border-gray-300 hover:text-gray-950 dark:border-white/[0.08] dark:text-gray-400 dark:hover:border-white/20 dark:hover:text-gray-200'
                    }`}
                  >
                    {tag}
                    <span className="ml-1 opacity-55">{count}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </header>

      {/* Year-grouped Editorial Post List */}
      <div className="mt-10 space-y-12">
        {!filteredPosts.length ? (
          <div className="rounded-xl border border-gray-200/80 py-14 text-center dark:border-white/[0.08]">
            <p className="text-sm text-gray-500 dark:text-gray-400">{t.empty}</p>
            <button
              type="button"
              onClick={() => {
                setSearchValue('')
                handleSelectTag('')
              }}
              className="mt-4 cursor-pointer text-xs font-medium text-violet-600 hover:underline dark:text-indigo-400"
            >
              {t.clearFilter}
            </button>
          </div>
        ) : (
          groupedByYear.map(([year, yearPosts]) => (
            <section key={year} className="space-y-2">
              <div className="flex items-center gap-3 pb-2">
                <h2 className="font-mono text-sm font-semibold text-violet-600 tabular-nums dark:text-indigo-400">
                  {year}
                </h2>
                <span className="h-px flex-1 bg-gray-200/80 dark:bg-white/[0.07]" />
                <span className="font-mono text-xs text-gray-400 tabular-nums dark:text-gray-500">
                  {t.yearCount(yearPosts.length)}
                </span>
              </div>

              <div className="divide-y divide-gray-100 dark:divide-white/[0.06]">
                {yearPosts.map((post) => {
                  const { slug, date, tags } = post
                  const { title, summary } = postCopy(post, language)
                  const handbook = post.layout === 'PostHandbook'
                  const interactive = post.layout === 'PostInteractive'
                  const action = interactive ? t.openDemo : t.readMore

                  return (
                    <article
                      key={slug}
                      className="group -mx-3 rounded-xl px-3 py-5.5 transition-colors duration-200 hover:bg-gray-50/90 dark:hover:bg-white/[0.025]"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-gray-400 tabular-nums dark:text-gray-500">
                        <time dateTime={date}>{formatShortDate(date)}</time>
                        <span>·</span>
                        <span>
                          {handbook
                            ? t.handbook
                            : interactive
                              ? t.interactive
                              : t.minRead(getReadingMinutes(post))}
                        </span>
                      </div>

                      <h3 className="font-display mt-2 text-xl leading-snug font-bold tracking-tight text-gray-950 transition-colors group-hover:text-violet-700 dark:text-gray-100 dark:group-hover:text-indigo-300">
                        <Link href={`/blog/${slug}`} className="block">
                          {title}
                        </Link>
                      </h3>

                      {!interactive && summary && (
                        <p className="mt-2 line-clamp-2 text-[0.92rem] leading-7 text-gray-600 dark:text-gray-400">
                          {summary}
                        </p>
                      )}

                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {tags?.slice(0, 5).map((tag) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleSelectTag(tag)}
                              className="cursor-pointer rounded-md border border-gray-200/80 bg-white/80 px-2 py-0.5 font-mono text-[11px] text-gray-500 transition-colors hover:border-violet-300 hover:text-violet-700 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-gray-400 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                            >
                              {tag}
                            </button>
                          ))}
                        </div>

                        <Link
                          href={`/blog/${slug}`}
                          aria-label={`${action} "${title}"`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 transition-colors group-hover:text-violet-600 dark:text-gray-400 dark:group-hover:text-indigo-400"
                        >
                          <span>{action}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {!isFiltering && pagination && pagination.totalPages > 1 && (
        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
      )}
    </div>
  )
}
