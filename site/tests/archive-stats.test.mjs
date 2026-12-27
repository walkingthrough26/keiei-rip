import assert from 'node:assert/strict'
import test from 'node:test'
import { getArchiveStats } from '../lib/archive-stats.ts'

test('year bounds use only positive safe integers while all articles count', () => {
  const articles = [
    { year: 2026 },
    { year: null },
    {},
    { year: '' },
    { year: '   ' },
    { year: '1990' },
    { year: '不明' },
    { year: false },
    { year: 0 },
    { year: -1 },
    { year: 2000.5 },
    { year: NaN },
    { year: Infinity },
    { year: -Infinity },
    { year: Number.MAX_SAFE_INTEGER + 1 },
    { year: 2001 },
  ]

  assert.deepEqual(getArchiveStats(articles), {
    total: articles.length,
    oldestYear: 2001,
    newestYear: 2026,
  })
})

test('one known year is both the oldest and the newest', () => {
  assert.deepEqual(getArchiveStats([{ year: null }, { year: 2010 }]), {
    total: 2,
    oldestYear: 2010,
    newestYear: 2010,
  })
})

test('articles with no known year still count', () => {
  assert.deepEqual(getArchiveStats([{ year: null }, { year: '' }, {}]), {
    total: 3,
    oldestYear: null,
    newestYear: null,
  })
})

test('an empty archive has no year bounds and a zero article count', () => {
  assert.deepEqual(getArchiveStats([]), {
    total: 0,
    oldestYear: null,
    newestYear: null,
  })
})
