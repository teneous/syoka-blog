import type { ReactNode } from 'react'
import type { Blog } from 'contentlayer/generated'

interface Props {
  content: Pick<Blog, 'title' | 'layout'>
  children: ReactNode
}

// The interactive document owns its title, navigation and narration.
export default function PostInteractive({ content, children }: Props) {
  return (
    <article
      aria-label={content.layout === 'PostHandbook' ? undefined : content.title}
      aria-labelledby={content.layout === 'PostHandbook' ? 'handbook-title' : undefined}
      className="-mx-4 sm:-mx-6 lg:-mx-8 [&_iframe]:block [&_iframe]:min-h-[calc(100svh-3.8125rem)] [&_iframe]:w-full [&_iframe]:border-0 [&_iframe]:[color-scheme:light] dark:[&_iframe]:[color-scheme:dark]"
    >
      {children}
    </article>
  )
}
