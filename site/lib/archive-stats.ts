export function getArchiveStats(articles: readonly { year?: unknown }[]) {
  let oldestYear: number | null = null
  let newestYear: number | null = null

  for (const { year } of articles) {
    if (typeof year !== 'number' || !Number.isSafeInteger(year) || year <= 0) continue

    oldestYear = Math.min(oldestYear ?? year, year)
    newestYear = Math.max(newestYear ?? year, year)
  }

  return { total: articles.length, oldestYear, newestYear }
}
