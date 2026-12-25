import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { writePublicFiles } from '../scripts/publish.ts'
import { getPublishedPosts, postSummary, serializeJsonLd } from '../lib/posts.ts'

const older = {
  date: '2025-04-20T00:00:00Z',
  title: 'Notes & examples',
  tags: ['AI', 'A & B'],
  path: 'blog/older',
  readingTime: { minutes: 1.8 },
  toc: ['long'],
  body: { raw: 'private body' },
  structuredData: { headline: 'unnecessary' },
}
const newer = {
  ...older,
  date: '2026-01-01T00:00:00Z',
  title: '新版',
  titleEn: 'New',
  path: 'blog/new',
}
const draft = {
  ...newer,
  title: 'unpublished',
  path: 'blog/draft',
  tags: ['AI', 'retired'],
  draft: true,
}

test('lists only include public posts and fields used by readers', () => {
  const blogs = [older, draft, newer]
  const posts = getPublishedPosts(blogs)
  assert.deepEqual(posts, [newer, older])
  assert.equal(blogs[0], older)
  const summary = postSummary(older)
  assert.equal(summary.minutes, 2)
  for (const key of ['body', 'toc', 'structuredData', 'readingTime']) {
    assert.ok(!(key in summary), key)
  }
})

test('search, main RSS and tag feeds drop drafts and previously published files', (t) => {
  const out = mkdtempSync(join(tmpdir(), 'blog-feeds-'))
  t.after(() => rmSync(out, { recursive: true, force: true }))
  const read = (file) => readFileSync(join(out, file), 'utf8')
  writePublicFiles([{ ...draft, draft: false }], out)
  assert.ok(existsSync(join(out, 'tags/retired/feed.xml')))

  const counts = writePublicFiles([older, draft, newer], out)
  assert.equal(counts.ai, 2)
  assert.equal(counts.retired, undefined)
  assert.ok(!existsSync(join(out, 'tags/retired/feed.xml')))
  const index = JSON.parse(read('search.json'))
  assert.deepEqual(
    index.map((post) => post.path),
    ['blog/new', 'blog/older']
  )
  assert.equal(index[0].titleEn, 'New')
  assert.doesNotMatch(read('search.json'), /unpublished|body|toc|structuredData|readingTime/)
  for (const file of ['feed.xml', 'tags/ai/feed.xml']) {
    const xml = read(file)
    assert.doesNotMatch(xml, /unpublished|undefined/)
    assert.match(xml, /<category>A &amp; B<\/category>/)
    assert.ok(xml.indexOf('blog/new') < xml.indexOf('blog/older'))
  }

  writePublicFiles([draft], out)
  assert.deepEqual(JSON.parse(read('search.json')), [])
  assert.ok(!existsSync(join(out, 'feed.xml')))
  assert.ok(!existsSync(join(out, 'tags/ai/feed.xml')))
})

test('JSON-LD text stays inside the script element and round-trips', () => {
  const data = { title: 'A </script> & <B>' }
  const serialized = serializeJsonLd(data)
  assert.ok(!serialized.includes('<'))
  assert.deepEqual(JSON.parse(serialized), data)
})
