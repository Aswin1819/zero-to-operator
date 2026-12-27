// Content checks: run with `npm run check`. Fails on broken references or a case study that breaks the template.
import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
const C = 'src/content', L = path.join(C, 'lessons'), json = (f) => JSON.parse(fs.readFileSync(path.join(C, f), 'utf8'))
const sources = json('sources.json'), glossary = json('glossary.json'), sprint = json('sprint.json')
const tags = ['Sales', 'Pitching', 'Outreach', 'Finance', 'Careers', 'Case Studies']
const template = ['Context', 'Wedge and GTM', 'Economics and moat', 'What went wrong', '3 takeaways for a junior operator']
const errors = [], used = new Set(), slugs = new Set(), bodies = []
for (const d of fs.readdirSync(L).sort()) for (const f of fs.readdirSync(path.join(L, d)).sort()) {
  const id = `${d}/${f}`, raw = fs.readFileSync(path.join(L, d, f), 'utf8').replace(/\r\n/g, '\n')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/), fm = parse(m[1]), slug = f.replace(/^\d+-|\.mdx$/g, '')
  if (slugs.has(slug)) errors.push(`${id}: duplicate slug`)
  slugs.add(slug); bodies.push([id, raw])
  for (const k of ['title', 'summary', 'tags']) if (!fm[k]) errors.push(`${id}: missing ${k}`)
  fm.tags?.forEach((t) => tags.includes(t) || errors.push(`${id}: unknown tag ${t}`))
  if (!fm.quiz?.length) errors.push(`${id}: no quick check`)
  fm.quiz?.forEach((q, i) => (q.options?.[q.answer] && q.why) || errors.push(`${id}: quiz ${i + 1} is incomplete`))
  fm.scripts?.forEach((s) => (s.title && s.channel && s.body) || errors.push(`${id}: incomplete script`))
  for (const [, c, t] of raw.matchAll(/<Cite id="([^"]+)" t="(.)"/g)) { used.add(c); if (!sources[c]) errors.push(`${id}: unknown source ${c}`); if (!'PSAU'.includes(t)) errors.push(`${id}: bad tier ${t}`) }
  if (d.startsWith('07') && !f.startsWith('01')) {
    const heads = [...m[2].matchAll(/^## (.+)$/gm)].map((x) => x[1]).filter((h) => template.includes(h))
    if (heads.join() !== template.join()) errors.push(`${id}: does not follow the case template (${heads.join(', ')})`)
    const tk = m[2].split('## 3 takeaways for a junior operator')[1] ?? ''
    if ((tk.match(/^\d\. /gm) ?? []).length !== 3) errors.push(`${id}: needs exactly 3 takeaways`)
  }
}
for (const [id, raw] of bodies) for (const [, s] of raw.matchAll(/\]\(\/learn\/([a-z0-9-]+)/g)) if (!slugs.has(s)) errors.push(`${id}: broken link ${s}`)
glossary.forEach((g) => slugs.has(g.lesson) || errors.push(`glossary: ${g.term} points to missing lesson ${g.lesson}`))
const days = sprint.flatMap((w) => w.days)
if (days.length !== 30) errors.push(`sprint has ${days.length} days`)
const unused = Object.keys(sources).filter((s) => !used.has(s))
console.log(`${slugs.size} lessons, ${used.size} sources cited, ${glossary.length} terms, sprint ${days.reduce((n, d) => n + d.min, 0)} min`)
if (unused.length) console.log('Unused sources:', unused.join(', '))
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log('Content OK')
