import { allAuthors, allBlogs } from 'contentlayer/generated'
import site from '@/data/siteMetadata'
import { getPublishedPosts, postSummary } from './posts'

export const posts = getPublishedPosts(allBlogs)
export const summaries = posts.map(postSummary)

const indexBySlug = new Map(posts.map((post, index) => [post.slug, index]))
const authorNames = new Map(allAuthors.map((author) => [author.slug, author.name]))

function socialImageUrl(image: string) {
  const prefix = process.env.BASE_PATH || ''
  if (
    prefix &&
    image.startsWith('/') &&
    !image.startsWith('//') &&
    !image.startsWith(`${prefix}/`)
  ) {
    return new URL(prefix + image, site.siteUrl).href
  }
  return new URL(image, site.siteUrl).href
}

export function getArticle(slug: string) {
  const index = indexBySlug.get(slug)
  if (index === undefined) return
  const post = posts[index]
  const authors = (post.authors ?? ['default'])
    .map((author) => authorNames.get(author))
    .filter((name): name is string => Boolean(name))
  const images: string[] = typeof post.images === 'string' ? [post.images] : (post.images ?? [])
  return {
    post,
    authors: authors.length ? authors : [site.author],
    images: (images.length ? images : [site.socialBanner]).map(socialImageUrl),
    prev: summaries[index + 1],
    next: summaries[index - 1],
  }
}
