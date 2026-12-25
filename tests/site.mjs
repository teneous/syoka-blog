import assert from 'node:assert/strict'
import test from 'node:test'

// Verify the actual server response before a browser repairs invalid markup.
const base = new URL((process.env.TEST_SITE_URL || 'http://127.0.0.1:3000').replace(/\/?$/, '/'))

async function read(path, language = 'zh') {
  const response = await fetch(new URL(path, base), {
    headers: { 'accept-language': language },
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(response.status, 200, path)
  return response.text()
}

test('RSS discovery is in the document head, including for streaming responses', async () => {
  const html = await read('blog')
  const head = html.slice(0, html.indexOf('</head>'))
  const tag = head.match(/<link\b[^>]*type="application\/rss\+xml"[^>]*>/)?.[0]
  assert.ok(tag, 'Missing RSS link in <head>')
  const href = tag.match(/href="([^"]+)"/)?.[1]
  assert.equal(new URL(href, base).pathname, new URL('feed.xml', base).pathname)
  assert.match(await read('feed.xml'), /<rss\b/)
})

test('published articles contain no nested paragraphs and use localized share metadata', async () => {
  const posts = JSON.parse(await read('search.json'))
  for (const post of posts) {
    for (const lang of ['zh', 'en']) {
      const html = await read(post.path, lang)
      const label = `${post.path} (${lang})`
      assert.ok(!/<p\b[^>]*>\s*<p\b/i.test(html), `Nested paragraphs in ${label}`)
      const title = lang === 'en' && post.titleEn ? post.titleEn : post.title
      const locale = /\p{Script=Han}/u.test(title) ? 'zh_CN' : 'en_US'
      assert.ok(html.includes(`property="og:locale" content="${locale}"`), label)
    }
  }
})
