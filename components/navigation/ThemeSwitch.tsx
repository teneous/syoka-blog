'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export default function ThemeSwitch() {
  const { setTheme, resolvedTheme } = useTheme()

  return (
    <button
      aria-label="Toggle Dark Mode"
      type="button"
      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-600 transition-colors duration-200 hover:bg-gray-100/80 hover:text-violet-600 dark:text-gray-300 dark:hover:bg-white/[0.06] dark:hover:text-indigo-400"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Moon className="h-4.5 w-4.5 dark:hidden" />
      <Sun className="hidden h-4.5 w-4.5 dark:block" />
    </button>
  )
}
