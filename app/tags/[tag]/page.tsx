import { redirect } from 'next/navigation'
import { slug } from 'github-slugger'
import { summaries } from '@/lib/blog'

const tags = new Map(summaries.flatMap((post) => post.tags.map((tag) => [slug(tag), tag] as const)))

export default async function TagRedirectPage({ params }: { params: Promise<{ tag: string }> }) {
  const tag = decodeURIComponent((await params).tag)
  redirect(`/blog?tag=${encodeURIComponent(tags.get(slug(tag)) ?? tag)}`)
}
