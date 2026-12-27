/**
 * Reads src/content at build time and exposes two virtual modules:
 *   virtual:course        lesson metadata (frontmatter, headings, minutes, cited sources)
 *   virtual:search-docs   plain-text search documents, one per heading
 * Lesson bodies stay as separate lazy MDX chunks.
 */
import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import GithubSlugger from 'github-slugger'
import type { Plugin } from 'vite'

const ROOT = path.resolve('src/content')
const LESSONS = path.join(ROOT, 'lessons')
const IDS = ['virtual:course', 'virtual:search-docs']

const strip = (s: string) =>
  s
    .replace(/<Cite[^>]*\/>/g, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`|>#]/g, ' ')
    .replace(/:?-{3,}:?/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export function readLessons() {
  const out = []
  for (const dir of fs.readdirSync(LESSONS).sort()) {
    const full = path.join(LESSONS, dir)
    if (!fs.statSync(full).isDirectory()) continue
    for (const file of fs.readdirSync(full).filter((f) => f.endsWith('.mdx')).sort()) {
      const raw = fs.readFileSync(path.join(full, file), 'utf8').replace(/\r\n/g, '\n')
      const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
      if (!m) throw new Error(`${dir}/${file}: missing frontmatter`)
      const fm = parse(m[1])
      const body = m[2]
      const slugger = new GithubSlugger()
      const sections: { depth: number; text: string; id: string; body: string }[] = [
        { depth: 1, text: fm.title, id: '', body: '' },
      ]
      for (const line of body.split('\n')) {
        const h = line.match(/^(#{2,3}) (.+)$/)
        if (h) {
          const text = strip(h[2])
          sections.push({ depth: h[1].length, text, id: slugger.slug(text), body: '' })
        } else sections[sections.length - 1].body += line + '\n'
      }
      const words = strip(body).split(' ').length
      const scriptWords = (fm.scripts ?? []).reduce((n: number, s: any) => n + s.body.split(/\s+/).length, 0)
      out.push({
        meta: {
          slug: file.replace(/^\d+-/, '').replace(/\.mdx$/, ''),
          module: Number(dir.slice(0, 2)),
          num: Number(file.slice(0, 2)),
          path: `/src/content/lessons/${dir}/${file}`,
          ...fm,
          minutes: Math.max(2, Math.round((words + scriptWords) / 200)),
          drill: fm.drill ?? 0,
          headings: sections.slice(1).map(({ depth, text, id }) => ({ depth, text, id })),
          cites: [...new Set([...raw.matchAll(/<Cite id="([^"]+)"/g)].map((x) => x[1]))],
        },
        sections: sections.map((s) => ({ ...s, body: strip(s.body) })),
      })
    }
  }
  return out
}

export function courseContent(): Plugin {
  return {
    name: 'course-content',
    resolveId: (id) => (IDS.includes(id) ? '\0' + id : null),
    load(id) {
      if (id === '\0virtual:course')
        return `export default ${JSON.stringify(readLessons().map((l) => l.meta))}`
      if (id === '\0virtual:search-docs') {
        const docs: object[] = []
        for (const { meta, sections } of readLessons()) {
          const where = `${String(meta.module).padStart(2, '0')}.${String(meta.num).padStart(2, '0')}`
          for (const s of sections)
            docs.push({
              id: `${meta.slug}#${s.id}`, url: `/learn/${meta.slug}${s.id ? '#' + s.id : ''}`,
              title: s.text, lesson: `${where} ${(meta as any).title}`, text: s.body, kind: 'Lesson',
            })
          ;((meta as any).scripts ?? []).forEach((s: any, i: number) =>
            docs.push({
              id: `${meta.slug}~${i}`, url: `/learn/${meta.slug}?tab=scripts`,
              title: s.title, lesson: `${where} ${(meta as any).title}`, text: s.body, kind: 'Script',
            }),
          )
        }
        const glossary = JSON.parse(fs.readFileSync(path.join(ROOT, 'glossary.json'), 'utf8'))
        for (const g of glossary)
          docs.push({ id: `g:${g.term}`, url: `/glossary?q=${encodeURIComponent(g.term)}`, title: g.term, lesson: 'Glossary', text: g.def, kind: 'Term' })
        return `export default ${JSON.stringify(docs)}`
      }
    },
    handleHotUpdate({ file, server }) {
      if (!file.replaceAll('\\', '/').includes('/src/content/')) return
      for (const id of IDS) {
        const mod = server.moduleGraph.getModuleById('\0' + id)
        if (mod) server.moduleGraph.invalidateModule(mod)
      }
    },
  }
}
