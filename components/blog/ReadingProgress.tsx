'use client'

import { useEffect, useRef } from 'react'
import { ArrowUp } from 'lucide-react'
import { useLanguage } from '@/components/common/useLanguage'

export default function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const { isZh } = useLanguage()

  useEffect(() => {
    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight
      const progress = height > 0 ? Math.min(1, Math.max(0, window.scrollY / height)) : 0
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`
      if (button.current) button.current.hidden = window.scrollY <= 50
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <>
      <div
        ref={bar}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-violet-600 to-cyan-500 transition-transform duration-75 dark:from-indigo-400 dark:to-cyan-400"
        style={{ transform: 'scaleX(0)' }}
      />
      <button
        ref={button}
        type="button"
        hidden
        aria-label={isZh ? '回到顶部' : 'Scroll to top'}
        onClick={() => window.scrollTo({ top: 0 })}
        className="fixed right-8 bottom-8 cursor-pointer rounded-full border border-gray-200/90 bg-white/90 p-2.5 text-gray-500 shadow-sm backdrop-blur-sm transition-colors hover:border-violet-300 hover:text-violet-600 max-md:hidden dark:border-white/10 dark:bg-gray-900/90 dark:text-gray-400 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </>
  )
}
