// Run from site/: node --test scripts/reading-perspectives.test.mjs (Node 24)
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { getAllArticles } from '../lib/articles.ts'
import { getReadingPerspective } from '../lib/reading-perspectives.ts'

const ZOOTY = '2026-12-26-zooty-ezakkamania'
const PEPPER = '2026-12-23-pepper-food-service'
const ENGINEER = '2026-12-25-engineer-no-mikata'
const CLINIC = '2026-12-14-shinjuku-ladies-clinic'
const CATEGORY = '急成長の罠'

test('only the two reviewed directional pairs have questions', () => {
  const articles = getAllArticles()
  const pilot = articles.filter((a) => a.category === CATEGORY)
  const pairs = pilot.flatMap((from) => pilot.flatMap((to) => {
    const question = getReadingPerspective(from.slug, to.slug, from.category)
    return question ? [[from.slug, to.slug, question]] : []
  }))
  assert.deepEqual(pairs.map(([from, to]) => [from, to]).sort(), [
    [PEPPER, ZOOTY], [ZOOTY, PEPPER],
  ])
  for (const [, , question] of pairs) {
    assert.match(question, /^[^。？\n]+？$/u)
    assert.ok(question.length <= 65)
  }
  assert.notEqual(pairs[0][2], pairs[1][2])
})

test('no fallback by destination, origin, category or self', () => {
  assert.equal(getReadingPerspective(ENGINEER, PEPPER, CATEGORY), undefined)
  assert.equal(getReadingPerspective(ZOOTY, ENGINEER, CATEGORY), undefined)
  assert.equal(getReadingPerspective(ZOOTY, ZOOTY, CATEGORY), undefined)
  assert.equal(getReadingPerspective(ZOOTY, PEPPER, '財務・M&A'), undefined)
  assert.equal(getReadingPerspective('unknown', PEPPER, CATEGORY), undefined)
  assert.equal(getReadingPerspective(ZOOTY, 'unknown', CATEGORY), undefined)
})

test('real recommendation algorithm: new articles move and then displace a reviewed pair', async () => {
  const originalCwd = process.cwd()
  const fixture = mkdtempSync(path.join(tmpdir(), 'd01a-related-'))
  try {
    const dir = path.join(fixture, 'content/articles')
    mkdirSync(dir, { recursive: true })
    for (const slug of [ZOOTY, PEPPER, ENGINEER, CLINIC]) {
      cpSync(path.join(originalCwd, 'content/articles', slug + '.md'), path.join(dir, slug + '.md'))
    }
    process.chdir(fixture)
    // articles.ts captures its directory at import time; instantiate it for this fixture.
    const { getRelatedArticles } = await import('../lib/articles.ts?d01a-fixture')
    const cards = () => getRelatedArticles(ZOOTY, CATEGORY).map((a) => [
      a.slug, getReadingPerspective(ZOOTY, a.slug, a.category),
    ])
    const question = getReadingPerspective(ZOOTY, PEPPER, CATEGORY)
    assert.ok(question)
    assert.deepEqual(cards(), [[ENGINEER, undefined], [PEPPER, question], [CLINIC, undefined]])

    const insert = (slug, date) => writeFileSync(path.join(dir, slug + '.md'), [
      '---', 'title: テスト専用', 'company: テスト専用', 'category: ' + CATEGORY,
      'year: 2026', 'status: test', 'date: "' + date + '"', 'description: テスト専用',
      'tags: []', '---', '', 'テスト専用', '',
    ].join('\n'))
    insert('fixture-new-1', '2026-12-27')
    assert.deepEqual(cards(), [['fixture-new-1', undefined], [ENGINEER, undefined], [PEPPER, question]])
    insert('fixture-new-2', '2026-12-28')
    assert.deepEqual(cards(), [['fixture-new-2', undefined], ['fixture-new-1', undefined], [ENGINEER, undefined]])
  } finally {
    process.chdir(originalCwd)
    rmSync(fixture, { recursive: true, force: true })
  }
})
