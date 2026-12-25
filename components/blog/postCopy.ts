import type { SiteLanguage } from '@/lib/language'

type PostCopy = {
  title: string
  titleEn?: string
  summary?: string
  summaryEn?: string
}

export function postCopy(post: PostCopy, language: SiteLanguage) {
  return {
    title: (language === 'en' && post.titleEn) || post.title,
    summary: (language === 'en' && post.summaryEn) || post.summary,
  }
}

// A reader can search in either language without changing the interface.
export function matchesPostCopy(post: PostCopy, query: string) {
  return [post.title, post.titleEn, post.summary, post.summaryEn].some((field) =>
    field?.toLowerCase().includes(query)
  )
}

export function matchesPost(post: PostCopy & { tags: string[] }, query: string) {
  return matchesPostCopy(post, query) || post.tags.some((tag) => tag.toLowerCase().includes(query))
}
