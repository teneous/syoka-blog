import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { capacity, smallOffice, largeOffice } from '../components/mdx/handbook/capacity.ts'
import { matchesPostCopy, postCopy } from '../components/blog/postCopy.ts'

function load(name) {
  return JSON.parse(
    readFileSync(new URL(`../components/mdx/handbook/content/${name}.json`, import.meta.url))
  )
}

const { first, groups } = load('checks')
const domains = groups.flatMap((group) => group.domains)
const items = domains.flatMap((domain) => domain.items)
const ids = new Set(items.map((item) => item.id))
const projects = load('projects')
const sources = load('sources')
const guides = load('guides')
const matrix = load('matrix')

function bilingual([zh, en]) {
  assert.ok(zh.trim().length && en.trim().length)
  assert.doesNotMatch(en, /\p{Script=Han}/u)
}

function checkIds(list) {
  assert.ok(list.length)
  assert.equal(new Set(list).size, list.length)
  for (const id of list) assert.ok(ids.has(id), id)
}

test('each of the 18 skills and every guide opens an existing set of checks in both languages', () => {
  assert.equal(matrix.length, 6)
  for (const row of matrix) {
    bilingual(row.name)
    assert.equal(row.cells.length, 3)
    for (const cell of row.cells) {
      for (const field of [cell.name, cell.caption, cell.example]) bilingual(field)
      checkIds(cell.items)
    }
  }
  assert.equal(guides.length, 41)
  assert.equal(new Set(guides.map((g) => g.id)).size, guides.length)
  for (const guide of guides) {
    bilingual(guide.name)
    bilingual(guide.intro)
    assert.equal(guide.steps[0].length, guide.steps[1].length)
    for (const [i, [title, body]] of guide.steps[0].entries()) {
      const [heading, text] = guide.steps[1][i]
      bilingual([title, heading])
      bilingual([body, text])
    }
    checkIds(guide.items)
  }
  assert.deepEqual(guides.find((g) => g.id === 'R1').items, first)
  assert.equal(first.length, 12)
  const { zones, flows } = load('network')
  for (const [table, n] of [
    [zones, 11],
    [flows, 14],
  ]) {
    assert.equal(table[0].length, n)
    assert.equal(table[1].length, n)
    assert.doesNotMatch(JSON.stringify(table[1]), /\p{Script=Han}/u)
  }
})

test('check IDs, bilingual evidence, projects and references stay consistent', () => {
  assert.equal(domains.length, 38)
  assert.equal(ids.size, 190)
  assert.equal(items.length, ids.size)
  assert.equal(projects.length, 99)
  assert.equal(sources.length, 55)
  for (const d of domains) {
    for (const field of [d.name, d.owner, d.freq, d.metric]) bilingual(field)
    for (const x of d.items) {
      assert.ok(x.id.startsWith(d.id))
      assert.match(x.p, /^P[012]$/)
      for (const field of [x.name, x.action, x.proof]) bilingual(field)
      for (const k of x.tools) assert.ok(projects.find((p) => p.key === k)?.items.includes(x.id), k)
    }
  }
  for (const g of [...domains, ...guides]) {
    for (const key of g.refs)
      assert.ok(
        sources.some((s) => s.key === key),
        key
      )
    for (const key of g.tools || [])
      assert.ok(
        projects.some((p) => p.key === key),
        key
      )
  }
  for (const p of projects) {
    bilingual(p.use)
    bilingual(p.limit)
    checkIds(p.items)
  }
  for (const ref of sources) {
    bilingual(ref.name)
    for (const d of ref.domains) assert.ok(domains.some((domain) => domain.id === d))
  }
  for (const x of [...projects, ...sources]) assert.equal(new URL(x.url).protocol, 'https:')
})

test('the office presets account for both WAN directions, ports, APs, PoE and uplink loss', () => {
  for (const [office, expected] of [
    [smallOffice, [240, 136, 94, 2, 6, 296]],
    [largeOffice, [480, 272, 188, 4, 12, 591]],
  ]) {
    const r = capacity(office)
    assert.equal(r.error, null)
    assert.deepEqual([r.needDown, r.needUp, r.ports, r.switches, r.aps, r.watts], expected)
    assert.equal(r.ratio, 2.4)
    assert.equal(r.afterLoss, 4.8)
  }
  assert.equal(capacity({ ...smallOffice, links: 1 }).afterLoss, null)
  assert.equal(capacity({ ...smallOffice, meet: 81 }).error, 'video')
  for (const input of [
    { ports: 0 },
    { busy: 101 },
    { staff: 10.5 },
    { perAP: NaN },
    { goal: 0 },
    { linkG: Infinity },
  ]) {
    assert.equal(capacity({ ...smallOffice, ...input }).error, 'range')
  }
})

test('either language can find a bilingual post and old single-language posts keep their own title', () => {
  const post = {
    title: '技术能力矩阵手册',
    titleEn: 'Technical Capability Matrix Handbook',
    summary: '网络',
    summaryEn: 'Office networks',
  }
  assert.equal(postCopy(post, 'en').title, post.titleEn)
  assert.equal(postCopy(post, 'zh').summary, post.summary)
  for (const term of ['矩阵', '网络', 'office', 'capability'])
    assert.equal(matchesPostCopy(post, term), true)
  assert.equal(postCopy({ title: '旧文' }, 'en').title, '旧文')
})
