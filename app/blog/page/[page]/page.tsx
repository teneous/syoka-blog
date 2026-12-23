import { Suspense } from 'react'
import ListLayout from '@/components/layouts/ListLayoutWithTags'
import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer'
import { allBlogs } from 'contentlayer/generated'
import { notFound } from 'next/navigation'

const POSTS_PER_PAGE = 10

export const generateStaticParams = async () => {
  const totalPages = Math.max(
    1,
    Math.ceil(allBlogs.filter((post) => !post.draft).length / POSTS_PER_PAGE)
  )
  const paths = Array.from({ length: totalPages }, (_, i) => ({ page: (i + 1).toString() }))

  return paths
}

export default async function Page(props: { params: Promise<{ page: string }> }) {
  const params = await props.params
  const posts = allCoreContent(sortPosts(allBlogs.filter((post) => !post.draft)))
  const pageNumber = parseInt(params.page as string)
  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE))

  // Return 404 for invalid page numbers or empty pages
  if (pageNumber <= 0 || pageNumber > totalPages || isNaN(pageNumber)) {
    return notFound()
  }
  const initialDisplayPosts = posts.slice(
    POSTS_PER_PAGE * (pageNumber - 1),
    POSTS_PER_PAGE * pageNumber
  )
  const pagination = {
    currentPage: pageNumber,
    totalPages: totalPages,
  }

  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl py-16" />}>
      <ListLayout
        posts={posts}
        initialDisplayPosts={initialDisplayPosts}
        pagination={pagination}
        title="Notes"
      />
    </Suspense>
  )
}
