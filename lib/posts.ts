import type { Blog } from 'contentlayer/generated'

export function getPublishedPosts(blogs: Blog[]) {
  return blogs.filter((post) => !post.draft).sort((a, b) => b.date.localeCompare(a.date))
}

export function searchDocument({ title, titleEn, summary, summaryEn, date, tags, path }: Blog) {
  return { title, titleEn, summary, summaryEn, date, tags, path }
}

export function postSummary(post: Blog) {
  return {
    ...searchDocument(post),
    layout: post.layout,
    minutes: Math.max(1, Math.round(post.readingTime?.minutes ?? 5)),
  }
}

export type SearchDocument = ReturnType<typeof searchDocument>
export type PostSummary = ReturnType<typeof postSummary>

export function serializeJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
