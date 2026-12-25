'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useLanguage } from '@/components/common/useLanguage'

export interface TocHeading {
  value: string
  url: string
  depth: number
}

export default function TableOfContents({ headings: items }: { headings: TocHeading[] }) {
  const { language } = useLanguage()
  const [activeId, setActiveId] = useState<string>(() => (items[0] ? items[0].url.slice(1) : ''))

  useEffect(() => {
    if (!items.length) return

    const ids = items.map((item) => item.url.slice(1))
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (!elements.length) return

    const desktop = window.matchMedia('(min-width: 64rem)')
    const onScroll = () => {
      if (!desktop.matches) return
      const offset = 120
      let current = elements[0].id
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= offset) {
          current = el.id
        } else {
          break
        }
      }
      setActiveId(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    desktop.addEventListener('change', onScroll)
    return () => {
      desktop.removeEventListener('change', onScroll)
      window.removeEventListener('scroll', onScroll)
    }
  }, [items])

  if (items.length < 2) return null

  const minDepth = Math.min(...items.map((item) => item.depth))

  return (
    <aside
      aria-label={language === 'zh' ? '文章目录' : 'Table of contents'}
      className="hidden self-stretch lg:order-first lg:block"
    >
      <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-1">
        <p className="mb-3 font-mono text-[11px] font-medium tracking-[0.2em] text-gray-400 uppercase dark:text-gray-500">
          {language === 'zh' ? '目录 · On this page' : 'On this page'}
        </p>

        <nav className="border-l border-gray-200/80 dark:border-white/[0.08]">
          <ul className="space-y-1">
            {items.map((item) => {
              const id = item.url.slice(1)
              const active = activeId === id
              const indent = Math.max(0, item.depth - minDepth)

              return (
                <li key={item.url}>
                  <a
                    href={item.url}
                    style={{ paddingLeft: `${12 + indent * 12}px` }}
                    className={`-ml-px block border-l-[1.5px] py-1 text-[13px] leading-snug transition-colors ${
                      active
                        ? 'border-violet-600 font-medium text-violet-700 dark:border-indigo-400 dark:text-indigo-300'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-200'
                    }`}
                  >
                    {item.value}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="mt-5 border-t border-gray-100 pt-4 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-gray-400 transition-colors hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-200"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>{language === 'zh' ? '回到顶部' : 'Back to top'}</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
