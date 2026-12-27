import type MiniSearch from 'minisearch'

export interface Doc { id: string; url: string; title: string; lesson: string; text: string; kind: 'Lesson' | 'Script' | 'Term' }
export type Hit = Doc & { terms: string[] }

let engine: Promise<{ ms: MiniSearch<Doc>; docs: Map<string, Doc> }> | undefined
/** The index is built in the browser on first use, so search works offline. */
export const loadSearch = () =>
  (engine ??= Promise.all([import('minisearch'), import('virtual:search-docs')]).then(([M, d]) => {
    const ms = new M.default<Doc>({
      fields: ['title', 'lesson', 'text'],
      searchOptions: { boost: { title: 4, lesson: 2 }, prefix: true, fuzzy: (t) => (t.length > 4 ? 0.2 : false), combineWith: 'AND' },
    })
    ms.addAll(d.default)
    return { ms, docs: new Map(d.default.map((x) => [x.id, x])) }
  }))

export async function search(q: string): Promise<Hit[]> {
  const { ms, docs } = await loadSearch()
  return ms.search(q).slice(0, 24).map((r) => ({ ...docs.get(r.id)!, terms: r.terms }))
}

export function snippet(text: string, terms: string[], len = 130) {
  const low = text.toLowerCase()
  const at = Math.min(...terms.map((t) => low.indexOf(t)).filter((i) => i >= 0), text.length)
  const from = at >= text.length ? 0 : Math.max(0, at - 40)
  return (from ? '…' : '') + text.slice(from, from + len) + (text.length > from + len ? '…' : '')
}
