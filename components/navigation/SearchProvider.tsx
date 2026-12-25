'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import { CornerDownLeft, Search, X } from 'lucide-react'
import { useLanguage } from '@/components/common/useLanguage'
import { matchesPostCopy, postCopy } from '@/components/blog/postCopy'

interface SearchDoc {
  title: string
  titleEn?: string
  summaryEn?: string
  path: string
  date: string
  summary?: string
  tags?: string[]
  draft?: boolean
}

interface SearchContextValue {
  open: () => void
  close: () => void
  toggle: () => void
}

const SearchContext = createContext<SearchContextValue>({
  open: () => {},
  close: () => {},
  toggle: () => {},
})

export function useSiteSearch() {
  return useContext(SearchContext)
}

function formatYMD(dateStr: string) {
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 10)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function SearchProvider({
  searchDocumentsPath = '/search.json',
  children,
}: {
  searchDocumentsPath?: string
  children: ReactNode
}) {
  const router = useRouter()
  const { language } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [docs, setDocs] = useState<SearchDoc[]>([])
  const [loaded, setLoaded] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => {
    setIsOpen(false)
    setQuery('')
    setActiveIndex(0)
  }, [])
  const toggle = useCallback(() => {
    setIsOpen((prev) => {
      if (prev) {
        setQuery('')
        setActiveIndex(0)
      }
      return !prev
    })
  }, [])

  // Fetch search index lazily on first open
  useEffect(() => {
    if (!isOpen || loaded) return
    let cancelled = false
    fetch(searchDocumentsPath)
      .then((res) => res.json())
      .then((data: SearchDoc[]) => {
        if (!cancelled && Array.isArray(data)) {
          setDocs(data.filter((doc) => !doc.draft))
          setLoaded(true)
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [isOpen, loaded, searchDocumentsPath])

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        toggle()
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, toggle, close])

  // Focus input & lock body scroll while open
  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => {
      document.body.style.overflow = prevOverflow
      window.clearTimeout(timer)
    }
  }, [isOpen])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return docs.slice(0, 8)
    return docs
      .filter((doc) => {
        const inTags = doc.tags?.some((tag) => tag.toLowerCase().includes(q))
        return matchesPostCopy(doc, q) || inTags
      })
      .slice(0, 10)
  }, [docs, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const navigateTo = useCallback(
    (doc: SearchDoc) => {
      close()
      const target = doc.path.startsWith('/') ? doc.path : `/${doc.path}`
      router.push(target)
    },
    [close, router]
  )

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const selected = results[activeIndex]
      if (selected) navigateTo(selected)
    }
  }

  const isZh = language === 'zh'

  return (
    <SearchContext.Provider value={{ open, close, toggle }}>
      {children}

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isZh ? '搜索文章' : 'Search articles'}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[3px] dark:bg-black/65"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close()
          }}
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200/90 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#11131a]/95">
            {/* Clean borderless search input (no harsh blue focus outline) */}
            <div className="flex items-center gap-3 border-b border-gray-200/80 px-4 py-3.5 dark:border-white/[0.08]">
              <Search className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={
                  isZh ? '搜索文章标题、摘要或标签...' : 'Search posts by title, summary, or tag...'
                }
                className="w-full border-0 bg-transparent p-0 text-sm text-gray-900 placeholder-gray-400 focus:ring-0 focus:outline-none dark:text-gray-100 dark:placeholder-gray-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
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

            {/* Section label */}
            <div className="px-4 pt-3 pb-1.5 font-mono text-[11px] font-medium tracking-[0.16em] text-gray-400 uppercase dark:text-gray-500">
              {isZh ? '文章 · Content' : 'Content'}
            </div>

            {/* Results list — soft restrained active state instead of bright neon fill */}
            <div className="max-h-[55vh] overflow-y-auto px-2 pb-2">
              {!loaded ? (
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
                              <span>{formatYMD(doc.date)}</span>
                              {doc.tags && doc.tags.length > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="truncate">
                                    {doc.tags.slice(0, 3).join(' / ')}
                                  </span>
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

            {/* Subtle keyboard hint footer */}
            <div className="flex items-center justify-between border-t border-gray-100 px-4 py-2 font-mono text-[11px] text-gray-400 dark:border-white/[0.06] dark:text-gray-500">
              <span>{isZh ? '↑↓ 切换 · ↵ 打开' : '↑↓ Navigate · ↵ Open'}</span>
              <span>{isZh ? `共 ${docs.length} 篇` : `${docs.length} posts`}</span>
            </div>
          </div>
        </div>
      )}
    </SearchContext.Provider>
  )
}
