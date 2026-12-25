'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CornerDownLeft, Search, X } from 'lucide-react'
import { useLanguage } from '@/components/common/useLanguage'
import { matchesPost, postCopy } from '@/components/blog/postCopy'
import type { SearchDocument } from '@/lib/posts'

export default function SearchButton({ searchPath }: { searchPath: string }) {
  const router = useRouter()
  const { language, isZh } = useLanguage()
  const label = isZh ? '搜索文章' : 'Search'
  const input = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [docs, setDocs] = useState<SearchDocument[] | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const close = () => dialog.current?.close()
  const toggle = useCallback(async () => {
    if (dialog.current?.open) return dialog.current.close()
    dialog.current?.showModal()
    if (docs || status === 'loading') return

    setStatus('loading')
    try {
      const response = await fetch(searchPath)
      if (!response.ok) throw new Error('Search index unavailable')
      const data = await response.json()
      if (!Array.isArray(data)) throw new Error('Invalid search index')
      setDocs(data.filter((doc) => !doc.draft && doc.path?.startsWith('blog/')))
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }, [docs, status, searchPath])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        toggle()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggle])

  const results = useMemo(() => {
    if (!docs) return []
    const term = query.trim().toLowerCase()
    return term ? docs.filter((doc) => matchesPost(doc, term)).slice(0, 10) : docs.slice(0, 8)
  }, [docs, query])

  function changeQuery(value: string) {
    setQuery(value)
    setActiveIndex(0)
  }

  function navigateTo(doc: SearchDocument) {
    close()
    router.push(`/${doc.path}`)
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!results.length || event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      const next = (activeIndex + direction + results.length) % results.length
      setActiveIndex(next)
      dialog.current?.querySelectorAll('li')[next]?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault()
      navigateTo(results[activeIndex])
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-haspopup="dialog"
        className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-gray-200/90 bg-gray-50/80 px-2.5 text-xs text-gray-500 transition-colors hover:border-gray-300 hover:text-gray-900 dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-white/20 dark:hover:text-gray-100"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden md:inline">{label}</span>
        <kbd className="hidden rounded border border-gray-200 bg-white px-1 py-0.5 font-mono text-[10px] leading-none text-gray-400 md:inline dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-500">
          ⌘K
        </kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label={isZh ? '搜索文章' : 'Search articles'}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none items-start justify-center bg-transparent px-4 pt-[12vh] backdrop:bg-black/45 backdrop:backdrop-blur-[3px] open:flex dark:backdrop:bg-black/65"
        onClose={() => changeQuery('')}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) close()
        }}
      >
        <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200/90 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#11131a]/95">
          <div className="flex items-center gap-3 border-b border-gray-200/80 px-4 py-3.5 dark:border-white/[0.08]">
            <Search className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />
            <input
              ref={input}
              type="text"
              aria-label={label}
              value={query}
              onChange={(e) => changeQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={
                isZh ? '搜索文章标题、摘要或标签...' : 'Search posts by title, summary, or tag...'
              }
              className="w-full border-0 bg-transparent p-0 text-sm text-gray-900 placeholder-gray-400 focus:ring-0 focus:outline-none dark:text-gray-100 dark:placeholder-gray-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  changeQuery('')
                  input.current?.focus()
                }}
                aria-label="Clear"
                className="cursor-pointer text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={close}
              className="shrink-0 cursor-pointer rounded border border-gray-200 px-1.5 py-0.5 font-mono text-[11px] text-gray-400 transition-colors hover:border-gray-300 hover:text-gray-600 dark:border-white/[0.12] dark:text-gray-500 dark:hover:text-gray-300"
            >
              ESC
            </button>
          </div>
          <div className="px-4 pt-3 pb-1.5 font-mono text-[11px] font-medium tracking-[0.16em] text-gray-400 uppercase dark:text-gray-500">
            {isZh ? '文章 · Content' : 'Content'}
          </div>
          <div className="max-h-[55vh] overflow-y-auto px-2 pb-2">
            {status === 'error' ? (
              <div role="alert" className="py-10 text-center text-xs text-gray-500">
                {isZh
                  ? '搜索加载失败，请重新打开重试。'
                  : 'Search unavailable. Reopen to try again.'}
              </div>
            ) : !docs ? (
              <div className="py-10 text-center text-xs text-gray-400 dark:text-gray-500">
                {isZh ? '加载索引中...' : 'Loading...'}
              </div>
            ) : results.length === 0 ? (
              <div className="py-10 text-center text-xs text-gray-400 dark:text-gray-500">
                {isZh ? '没有找到匹配的文章' : 'No matching posts found'}
              </div>
            ) : (
              <ul className="space-y-0.5">
                {results.map((doc, idx) => {
                  const active = idx === activeIndex
                  return (
                    <li key={doc.path}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigateTo(doc)}
                        className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-l-2 px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-violet-600 bg-gray-100/90 dark:border-indigo-400 dark:bg-white/[0.07]'
                            : 'border-transparent bg-transparent hover:bg-gray-50 dark:hover:bg-white/[0.03]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 font-mono text-[11px] text-gray-400 tabular-nums dark:text-gray-500">
                            <span>{doc.date.slice(0, 10)}</span>
                            {doc.tags && doc.tags.length > 0 && (
                              <>
                                <span>·</span>
                                <span className="truncate">{doc.tags.slice(0, 3).join(' / ')}</span>
                              </>
                            )}
                          </div>
                          <div
                            className={`mt-0.5 truncate text-sm font-medium transition-colors ${
                              active
                                ? 'text-gray-950 dark:text-white'
                                : 'text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {postCopy(doc, language).title}
                          </div>
                        </div>
                        <CornerDownLeft
                          className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                            active
                              ? 'text-violet-600 opacity-100 dark:text-indigo-400'
                              : 'opacity-0'
                          }`}
                        />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2 font-mono text-[11px] text-gray-400 dark:border-white/[0.06] dark:text-gray-500">
            <span>{isZh ? '↑↓ 切换 · ↵ 打开' : '↑↓ Navigate · ↵ Open'}</span>
            <span>{isZh ? `共 ${docs?.length ?? 0} 篇` : `${docs?.length ?? 0} posts`}</span>
          </div>
        </div>
      </dialog>
    </>
  )
}
