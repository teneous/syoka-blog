import { redirect } from 'next/navigation'
import { slug } from 'github-slugger'
import { allBlogs } from 'contentlayer/generated'

export default async function TagRedirectPage(props: { params: Promise<{ tag: string }> }) {
  const params = await props.params
  const decoded = decodeURIComponent(params.tag)

  // Try matching the original tag casing from posts first
  let matchedTag = decoded
  for (const post of allBlogs) {
    if (post.draft || !post.tags) continue
    const found = post.tags.find(
      (t) => t.toLowerCase() === decoded.toLowerCase() || slug(t) === slug(decoded)
    )
    if (found) {
      matchedTag = found
      break
    }
  }

  redirect(`/blog?tag=${encodeURIComponent(matchedTag)}`)
}
