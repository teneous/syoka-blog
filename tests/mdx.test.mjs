import assert from 'node:assert/strict'
import test from 'node:test'
import { extractHeadings, rehypeImageSize } from '../scripts/mdx.ts'

test('hidden deep headings still count when generating unique anchor links', () => {
  const markdown = '## A **bold** idea\n\n#### 标题\n\n## 标题\n\n```\n# ignored\n```'
  assert.deepEqual(extractHeadings(markdown), [
    { depth: 2, value: 'A bold idea', url: '#a-bold-idea' },
    { depth: 2, value: '标题', url: '#标题-1' },
  ])
})

test('images get dimensions from public files only', () => {
  const img = (src) => ({ type: 'element', tagName: 'img', properties: { src }, children: [] })
  const local = img('/static/images/logo.png?v=1')
  const external = img('https://example.org/image.png')
  const transform = rehypeImageSize()
  transform({ type: 'root', children: [local, external] })
  assert.ok(local.properties.width > 0 && local.properties.height > 0)
  assert.equal(external.properties.width, undefined)
  assert.throws(
    () => transform({ type: 'root', children: [img('/%2E%2E/package.json')] }),
    /Invalid image path/
  )
})
