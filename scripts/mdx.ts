import { readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import GithubSlugger from 'github-slugger'
import type { Root } from 'hast'
import { imageSize } from 'image-size'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { toString } from 'mdast-util-to-string'
import { visit } from 'unist-util-visit'

export function extractHeadings(markdown: string) {
  const slugger = new GithubSlugger()
  const headings: { value: string; url: string; depth: number }[] = []
  visit(fromMarkdown(markdown), 'heading', (heading) => {
    const value = toString(heading)
    const url = '#' + slugger.slug(value)
    if (heading.depth <= 3) headings.push({ value, url, depth: heading.depth })
  })
  return headings
}

// Resolve dimensions at build time so the browser can reserve space before the image loads.
export function rehypeImageSize() {
  const publicDir = resolve('public')
  return (tree: Root) => {
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'img') return
      const { src } = node.properties
      if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) return
      const file = resolve(publicDir, '.' + decodeURIComponent(src.split(/[?#]/)[0]))
      if (!file.startsWith(publicDir + sep)) throw new Error(`Invalid image path: ${src}`)
      const { width, height } = imageSize(readFileSync(file))
      Object.assign(node.properties, { width, height })
    })
  }
}
