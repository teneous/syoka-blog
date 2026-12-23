'use client'

import { Search } from 'lucide-react'
import { useLanguage } from '@/components/common/useLanguage'
import { useSiteSearch } from './SearchProvider'

export default function SearchButton() {
  const { language } = useLanguage()
  const { toggle } = useSiteSearch()
  const label = language === 'zh' ? '搜索文章' : 'Search'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-gray-200/90 bg-gray-50/80 px-2.5 text-xs text-gray-500 transition-colors hover:border-gray-300 hover:text-gray-900 dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-white/20 dark:hover:text-gray-100"
    >
      <Search className="h-3.5 w-3.5 shrink-0" />
      <span className="hidden md:inline">{label}</span>
      <kbd className="hidden rounded border border-gray-200 bg-white px-1 py-0.5 font-mono text-[10px] leading-none text-gray-400 md:inline dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-500">
        ⌘K
      </kbd>
    </button>
  )
}
