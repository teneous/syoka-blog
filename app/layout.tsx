import 'css/tailwind.css'

import { ThemeProvider } from 'next-themes'
import localFont from 'next/font/local'
import { getInitialLanguage } from './getInitialLanguage'
import siteMetadata from '@/data/siteMetadata'
import { Metadata } from 'next'
import Header from '@/components/navigation/Header'
import Footer from '@/components/navigation/Footer'
import { LanguageProvider } from '@/components/common/useLanguage'

const spaceGrotesk = localFont({
  src: '../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  weight: '300 700',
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const basePath = process.env.BASE_PATH || ''
  const initialLanguage = await getInitialLanguage()

  return (
    <html
      lang={initialLanguage === 'zh' ? 'zh-CN' : siteMetadata.language}
      className={`${spaceGrotesk.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <link rel="alternate" type="application/rss+xml" href={`${basePath}/feed.xml`} />
      <link rel="icon" href={`${basePath}/static/favicons/favicon.ico`} sizes="any" />
      <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fff" />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000" />
      <body className="bg-white pl-[calc(100vw-100%)] text-black antialiased dark:bg-gray-950 dark:text-white">
        <ThemeProvider attribute="class" defaultTheme={siteMetadata.theme} enableSystem>
          <LanguageProvider initialLanguage={initialLanguage}>
            <Header searchPath={`${basePath}/search.json`} />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <main>{children}</main>
              <Footer />
            </div>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
