import Hero from '@/components/home/Hero'
import Pipeline from '@/components/home/Pipeline'
import LatestPosts from '@/components/home/LatestPosts'
import ContactCTA from '@/components/home/ContactCTA'
import { summaries } from '@/lib/blog'

export default function Page() {
  const latest = summaries
    .slice(0, 5)
    .map(({ path, title, titleEn, date, tags, layout, minutes }) => ({
      path,
      title,
      titleEn,
      date,
      tags,
      layout,
      minutes,
    }))
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Hero />
      <Pipeline />
      <LatestPosts posts={latest} />
      <ContactCTA />
    </div>
  )
}
