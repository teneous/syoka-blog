import { Suspense } from 'react'
import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer'
import { allBlogs } from 'contentlayer/generated'
import { genPageMetadata } from 'app/seo'
import ListLayout from '@/components/layouts/ListLayoutWithTags'

export const metadata = genPageMetadata({ title: 'Notes' })

export default async function BlogPage() {
  const posts = allCoreContent(sortPosts(allBlogs.filter((post) => !post.draft)))

  return (
    <div className="min-h-screen">
      <Suspense fallback={<div className="mx-auto max-w-4xl py-16" />}>
        <ListLayout posts={posts} initialDisplayPosts={posts} />
      </Suspense>
    </div>
  )
}
