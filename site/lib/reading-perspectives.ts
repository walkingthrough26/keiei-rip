// D01a: editorially checked, directional pairs only. No category/position fallback.
// Both questions compare the articles' 「財務・資金構造」 sections, not inferred motives.
// Zooty: 繊研新聞 2025-10-27 (logistics and sourcing costs)
// https://senken.co.jp/posts/ezakkamania-251027
// JC-NET 2025-04-15 (sourcing costs, loan repayments and cash flow)
// https://n-seikei.jp/2025/04/post-109343.html
// Pepper: 2019年12月期決算説明会 pp.2,4 (sales, profits and existing-store sales)
// https://www.pepper-fs.co.jp/_img/ir/session/PFS20200226.pdf
const perspectives = [
  {
    from: '2026-12-26-zooty-ezakkamania',
    to: '2026-12-23-pepper-food-service',
    question: '仕入れ・物流への支出と店舗拡大への投資では、売上の伸び以外にどんな指標で採算を点検すべきか？',
  },
  {
    from: '2026-12-23-pepper-food-service',
    to: '2026-12-26-zooty-ezakkamania',
    question: '既存店の売上を追う外食と仕入れコストが変動するECでは、事業の収益力と手元資金をどう見極めるか？',
  },
] as const

export function getReadingPerspective(fromSlug: string, toSlug: string, category: string): string | undefined {
  if (category !== '急成長の罠' || fromSlug === toSlug) return undefined

  return perspectives.find(({ from, to }) => from === fromSlug && to === toSlug)?.question
}
