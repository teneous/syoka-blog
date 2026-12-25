import 'css/prism.css'
import 'katex/dist/katex.css'

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMDXComponent } from 'next-contentlayer2/hooks'
import { getInitialLanguage } from '@/app/getInitialLanguage'
import { postCopy } from '@/components/blog/postCopy'
import PostLayout from '@/components/layouts/PostLayout'
import PostInteractive from '@/components/layouts/PostInteractive'
import { components } from '@/components/mdx/MDXComponents'
import site from '@/data/siteMetadata'
import { getArticle, posts } from '@/lib/blog'
import { postSummary, serializeJsonLd } from '@/lib/posts'

type Props = { params: Promise<{ slug: string[] }> }

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug.split('/') }))
}

async function loadArticle({ params }: Props) {
  const { slug } = await params
  const article = getArticle(decodeURI(slug.join('/')))
  if (!article) notFound()
  const language = await getInitialLanguage()
  return { ...article, ...postCopy(article.post, language) }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { post, authors, images, title, summary } = await loadArticle(props)
  return {
    title,
    description: summary,
    openGraph: {
      title,
      description: summary,
      siteName: site.title,
      locale: /\p{Script=Han}/u.test(title) ? 'zh_CN' : 'en_US',
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.lastmod || post.date,
      url: './',
      images,
      authors,
    },
    twitter: { card: 'summary_large_image', title, description: summary, images },
  }
}

export default async function Page(props: Props) {
  const { post, authors, images, title, summary, prev, next } = await loadArticle(props)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: summary,
    datePublished: post.date,
    dateModified: post.lastmod || post.date,
    image: images[0],
    url: `${site.siteUrl}/${post.path}`,
    author: authors.map((name) => ({ '@type': 'Person', name })),
  }
  const Content = getMDXComponent(post.body.code)
  const content = { ...postSummary(post), title, summary, toc: post.toc, lastmod: post.lastmod }
  const body = <Content components={components} />

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      {post.layout === 'PostInteractive' || post.layout === 'PostHandbook' ? (
        <PostInteractive content={content}>{body}</PostInteractive>
      ) : (
        <PostLayout content={content} author={authors[0]} next={next} prev={prev}>
          {body}
        </PostLayout>
      )}
    </>
  )
}
