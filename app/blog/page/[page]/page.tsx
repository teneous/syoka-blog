import { genPageMetadata } from '@/app/seo'
import { notFound } from 'next/navigation'
import PostList from '@/components/blog/PostList'
import { summaries } from '@/lib/blog'

export const metadata = genPageMetadata('Notes')

const pageSize = 10
const totalPages = Math.max(1, Math.ceil(summaries.length / pageSize))

export function generateStaticParams() {
  return Array.from({ length: totalPages }, (_, i) => ({ page: String(i + 1) }))
}

export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params
  const currentPage = Number(page)
  if (!/^\d+$/.test(page) || currentPage < 1 || currentPage > totalPages) notFound()
  return <PostList posts={summaries} pagination={{ currentPage, totalPages, pageSize }} />
}
