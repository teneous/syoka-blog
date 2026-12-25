import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { slug } from 'github-slugger'
import { escape } from 'html-escaper'
import type { Blog } from 'contentlayer/generated'
import site from '../data/siteMetadata.js'
import { getPublishedPosts, searchDocument } from '../lib/posts.ts'

const author = escape(`${site.email} (${site.author})`)

function rssItem(post: Blog) {
  const url = escape(`${site.siteUrl}/${post.path}`)
  return `
    <item>
      <guid>${url}</guid>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      ${post.summary ? `<description>${escape(post.summary)}</description>` : ''}
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <author>${author}</author>
      ${post.tags.map((tag) => `<category>${escape(tag)}</category>`).join('')}
    </item>`
}

function rss(posts: Blog[], page: string) {
  return `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(site.title)}</title>
    <link>${site.siteUrl}/blog</link>
    <description>${escape(site.description)}</description>
    <language>${site.language}</language>
    <managingEditor>${author}</managingEditor>
    <webMaster>${author}</webMaster>
    <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
    <atom:link href="${escape(`${site.siteUrl}/${page}`)}" rel="self" type="application/rss+xml"/>
    ${posts.map(rssItem).join('')}
  </channel>
</rss>
`
}

export function writePublicFiles(blogs: Blog[], outputDir: string) {
  const posts = getPublishedPosts(blogs)
  const byTag = new Map<string, Blog[]>()
  for (const post of posts) {
    for (const tag of new Set(post.tags.map((name) => slug(name)))) {
      if (!tag) continue
      const group = byTag.get(tag) ?? []
      group.push(post)
      byTag.set(tag, group)
    }
  }

  const tagsDir = join(outputDir, 'tags')
  mkdirSync(tagsDir, { recursive: true })
  // Remove only generated feeds left behind when a tag is retired or a post becomes a draft.
  for (const entry of readdirSync(tagsDir, { withFileTypes: true })) {
    if (entry.isDirectory() && !byTag.has(entry.name)) {
      rmSync(join(tagsDir, entry.name, 'feed.xml'), { force: true })
    }
  }
  for (const [tag, group] of byTag) {
    mkdirSync(join(tagsDir, tag), { recursive: true })
    const page = `tags/${tag}/feed.xml`
    writeFileSync(join(outputDir, page), rss(group, page))
  }

  const feed = join(outputDir, 'feed.xml')
  if (posts.length) writeFileSync(feed, rss(posts, 'feed.xml'))
  else rmSync(feed, { force: true })
  writeFileSync(join(outputDir, 'search.json'), JSON.stringify(posts.map(searchDocument)))
  return Object.fromEntries(Array.from(byTag, ([tag, group]) => [tag, group.length]))
}
