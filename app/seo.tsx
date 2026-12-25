import type { Metadata } from 'next'
import site from '@/data/siteMetadata'

export function genPageMetadata(title: string): Metadata {
  const social = {
    title: `${title} | ${site.title}`,
    description: site.description,
    images: [site.socialBanner],
  }
  return {
    title,
    openGraph: { ...social, url: './', siteName: site.title, locale: 'en_US', type: 'website' },
    twitter: { ...social, card: 'summary_large_image' },
  }
}
