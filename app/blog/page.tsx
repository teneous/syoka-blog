import { genPageMetadata } from '@/app/seo'
import PostList from '@/components/blog/PostList'
import { summaries } from '@/lib/blog'

export const metadata = genPageMetadata('Notes')

export default function BlogPage() {
  return (
    <div className="min-h-screen">
      <PostList posts={summaries} />
    </div>
  )
}
