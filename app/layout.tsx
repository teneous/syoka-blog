import 'css/tailwind.css'
import 'pliny/search/algolia.css'
import 'remark-github-blockquote-alert/alert.css'

import { Space_Grotesk } from 'next/font/google'
import { cookies, headers } from 'next/headers'
import siteMetadata from '@/data/siteMetadata'
import { ThemeProviders } from './theme-providers'
import { Metadata } from 'next'
import SectionContainer from '@/components/layouts/SectionContainer'
import Header from '@/components/navigation/Header'
import Footer from '@/components/navigation/Footer'
import SearchProvider from '@/components/navigation/SearchProvider'
import DevToolsDetector from '@/components/common/DevToolsDetector'
import { LanguageProvider, type SiteLanguage } from '@/components/common/useLanguage'

const space_grotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    default: siteMetadata.title,
    template: `%s | ${siteMetadata.title}`,
  },
  description: siteMetadata.description,
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: './',
    siteName: siteMetadata.title,
    images: [siteMetadata.socialBanner],
    locale: 'en_US',
    type: 'website',
  },
  alternates: {
    canonical: './',
    types: {
      'application/rss+xml': `${siteMetadata.siteUrl}/feed.xml`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  twitter: {
    title: siteMetadata.title,
    card: 'summary_large_image',
    images: [siteMetadata.socialBanner],
  },
}

const getInitialLanguage = async (): Promise<SiteLanguage> => {
  const cookieStore = await cookies()
  const storedLanguage = cookieStore.get('syoka-studio-language')?.value

  if (storedLanguage === 'zh' || storedLanguage === 'en') {
    return storedLanguage
  }

  const headerStore = await headers()
  return headerStore.get('x-syoka-default-language') === 'zh' ? 'zh' : 'en'
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const basePath = process.env.BASE_PATH || ''
  const initialLanguage = await getInitialLanguage()

  return (
    <html
      lang={initialLanguage === 'zh' ? 'zh-CN' : siteMetadata.language}
      className={`${space_grotesk.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <link rel="icon" href={`${basePath}/static/favicons/favicon.ico`} sizes="any" />
      <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff" />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000" />
      <link rel="alternate" type="application/rss+xml" href={`${basePath}/feed.xml`} />
      <body className="bg-white pl-[calc(100vw-100%)] text-black antialiased dark:bg-gray-950 dark:text-white">
        <ThemeProviders>
          <LanguageProvider initialLanguage={initialLanguage}>
            <SearchProvider searchDocumentsPath={`${basePath}/search.json`}>
              <Header />
              <SectionContainer>
                <main className="mb-auto">{children}</main>
                <Footer />
              </SectionContainer>
            </SearchProvider>
            <DevToolsDetector />
          </LanguageProvider>
        </ThemeProviders>
      </body>
    </html>
  )
}
