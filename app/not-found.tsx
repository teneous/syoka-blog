import { ArrowLeft } from 'lucide-react'
import Link from '@/components/common/Link'
import LocalizedText from '@/components/common/LocalizedText'

export default function NotFound() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center gap-6 text-center">
      <p className="font-mono text-sm tracking-widest text-violet-600 dark:text-indigo-400">404</p>
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
        <LocalizedText en="Page not found" zh="页面未找到" />
      </h1>
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-violet-600 dark:text-gray-300 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <LocalizedText en="Back to Home" zh="返回首页" />
      </Link>
    </div>
  )
}
