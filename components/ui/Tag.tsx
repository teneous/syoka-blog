import Link from '@/components/common/Link'

interface Props {
  text: string
}

const Tag = ({ text }: Props) => {
  return (
    <Link
      href={`/blog?tag=${encodeURIComponent(text)}`}
      className="inline-flex items-center rounded-md border border-gray-200/80 bg-gray-50/90 px-2 py-0.5 font-mono text-xs font-normal text-gray-600 transition-colors hover:border-violet-300 hover:text-violet-700 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
    >
      {text}
    </Link>
  )
}

export default Tag
