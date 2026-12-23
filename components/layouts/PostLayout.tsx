import { ReactNode } from 'react'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog, Authors } from 'contentlayer/generated'
import { ArrowLeft } from 'lucide-react'
import ScrollTopAndComment from '@/components/blog/ScrollTopAndComment'
import ReadingProgress from '@/components/blog/ReadingProgress'
import TableOfContents, { type TocHeading } from '@/components/blog/TableOfContents'
import LocalizedText from '@/components/common/LocalizedText'
import Tag from '@/components/ui/Tag'
import Link from '@/components/common/Link'

interface LayoutProps {
  content: CoreContent<Blog>
  authorDetails: CoreContent<Authors>[]
  next?: { path: string; title: string }
  prev?: { path: string; title: string }
  children: ReactNode
}

function formatDateYMD(dateStr: string) {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 10)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function PostLayout({ content, authorDetails, next, prev, children }: LayoutProps) {
  const { date, lastmod, title, summary, tags, readingTime, toc } = content
  const minutes = Math.max(
    1,
    Math.round((readingTime as { minutes?: number } | undefined)?.minutes ?? 5)
  )
  const headings = Array.isArray(toc) ? (toc as TocHeading[]) : []
  const hasToc = headings.filter((h) => h.depth >= 1 && h.depth <= 3).length >= 2

  return (
    <>
      <ReadingProgress />
      <ScrollTopAndComment />

      <article className="mx-auto max-w-[1100px] py-10 sm:py-14">
        {/* Back link */}
        <div className="mb-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 transition-colors hover:text-violet-600 dark:text-gray-400 dark:hover:text-indigo-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <LocalizedText en="Back to Notes" zh="返回文章列表" />
          </Link>
        </div>

        {/* Reading Grid: Sticky Left TOC (216px) + Balanced Main Column (820px) */}
        <div
          className={
            hasToc
              ? 'grid grid-cols-1 items-start gap-12 lg:grid-cols-[216px_minmax(0,820px)] lg:justify-between xl:gap-14'
              : 'mx-auto max-w-[820px]'
          }
        >
          {/* Main Column (Title Header at Top + Prose & Interactive Figures) */}
          <div className="min-w-0">
            <header className="border-b border-gray-200/80 pb-8 dark:border-white/[0.08]">
              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-gray-500 tabular-nums dark:text-gray-400">
                <time dateTime={date}>{formatDateYMD(date)}</time>
                <span>·</span>
                <span>
                  <LocalizedText en={`${minutes} min read`} zh={`约 ${minutes} 分钟阅读`} />
                </span>
                {authorDetails[0]?.name && (
                  <>
                    <span>·</span>
                    <span>{authorDetails[0].name}</span>
                  </>
                )}
                {lastmod && lastmod !== date && (
                  <>
                    <span>·</span>
                    <span>
                      <LocalizedText
                        en={`Updated ${formatDateYMD(lastmod)}`}
                        zh={`更新于 ${formatDateYMD(lastmod)}`}
                      />
                    </span>
                  </>
                )}
              </div>

              {/* Editorial Title */}
              <h1 className="font-display mt-4 text-[1.85rem] leading-[1.32] font-bold tracking-tight text-balance text-gray-950 sm:text-[2.25rem] dark:text-white">
                {title}
              </h1>

              {/* Summary Lead */}
              {summary && (
                <p className="mt-4 text-[0.98rem] leading-[1.8] text-gray-600 dark:text-gray-400">
                  {summary}
                </p>
              )}

              {/* Subtle Tags */}
              {tags && tags.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-1.5">
                  {tags.map((tag) => (
                    <Tag key={tag} text={tag} />
                  ))}
                </div>
              )}
            </header>

            {/* Long-form MDX Content */}
            <div className="prose dark:prose-invert max-w-none pt-8 pb-12">{children}</div>

            {/* Prev / Next Navigation Cards */}
            {(prev || next) && (
              <footer className="border-t border-gray-200/80 pt-8 dark:border-white/[0.08]">
                <nav
                  aria-label="Article navigation"
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  {prev && prev.path ? (
                    <Link
                      href={`/${prev.path}`}
                      rel="prev"
                      className="group rounded-xl border border-gray-200/90 bg-white/70 p-4.5 transition-colors hover:border-violet-300 dark:border-white/[0.09] dark:bg-white/[0.02] dark:hover:border-indigo-400/40"
                    >
                      <span className="block font-mono text-xs text-gray-400 dark:text-gray-500">
                        ← <LocalizedText en="Previous" zh="上一篇" />
                      </span>
                      <span className="mt-1.5 block text-sm leading-snug font-semibold text-gray-900 transition-colors group-hover:text-violet-700 dark:text-gray-100 dark:group-hover:text-indigo-300">
                        {prev.title}
                      </span>
                    </Link>
                  ) : (
                    <div />
                  )}

                  {next && next.path && (
                    <Link
                      href={`/${next.path}`}
                      rel="next"
                      className="group rounded-xl border border-gray-200/90 bg-white/70 p-4.5 text-left transition-colors hover:border-violet-300 sm:text-right dark:border-white/[0.09] dark:bg-white/[0.02] dark:hover:border-indigo-400/40"
                    >
                      <span className="block font-mono text-xs text-gray-400 dark:text-gray-500">
                        <LocalizedText en="Next" zh="下一篇" /> →
                      </span>
                      <span className="mt-1.5 block text-sm leading-snug font-semibold text-gray-900 transition-colors group-hover:text-violet-700 dark:text-gray-100 dark:group-hover:text-indigo-300">
                        {next.title}
                      </span>
                    </Link>
                  )}
                </nav>
              </footer>
            )}
          </div>

          {/* Sticky Right Table of Contents */}
          {hasToc && <TableOfContents headings={headings} />}
        </div>
      </article>
    </>
  )
}
