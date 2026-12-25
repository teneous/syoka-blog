import TOCInline from 'pliny/ui/TOCInline'
import dynamic from 'next/dynamic'
import BlogNewsletterForm from 'pliny/ui/BlogNewsletterForm'
import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import TableWrapper from './TableWrapper'
import Pre from './Pre'
import CustomLink from '@/components/common/Link'

export const components: MDXComponents = {
  CapabilityHandbook: dynamic(() => import('./handbook/Handbook')),
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
}
