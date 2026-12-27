import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Printer } from 'lucide-react'
import glossary from '@/content/glossary.json'
import reading from '@/content/reading.json'
import { bySlug, code, lessons, loadBody, mods, pad } from '@/lib/course'
import { LessonBody, QuickCheck, Scripts, Sources } from '@/components/LessonParts'
import { PitchBuilder } from '@/widgets/widgets'

const Page = ({ title, intro, children }: { title: string; intro: string; children: ReactNode }) => (
  <main id="main" className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6">
    <h1 className="text-4xl font-bold">{title}</h1><p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-soft">{intro}</p><div className="mt-8">{children}</div>
  </main>
)

export function Glossary() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const groups = useMemo(() => {
    const t = q.toLowerCase()
    const hit = glossary.filter((g) => !t || g.term.toLowerCase().includes(t) || g.def.toLowerCase().includes(t))
    const by = new Map<string, typeof glossary>()
    for (const g of hit) {
      const letter = g.term[0].toUpperCase()
      by.set(letter, [...(by.get(letter) ?? []), g])
    }
    return [...by]
  }, [q])
  return (
    <Page title="Glossary" intro={`${glossary.length} terms you will hear in a sales team or a startup, in plain words.`}>
      <input type="search" value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} placeholder="Filter terms" aria-label="Filter glossary terms" className="no-print h-12 w-full max-w-md rounded-lg border border-line-strong bg-panel px-4" />
      {!q && <nav aria-label="Letters" className="no-print mt-4 flex flex-wrap gap-1">{groups.map(([L]) => <a key={L} href={`#letter-${L}`} className="grid size-11 place-items-center rounded-md font-mono text-sm hover:bg-sunk">{L}</a>)}</nav>}
      {groups.map(([L, ts]) => (
        <section key={L} id={`letter-${L}`} className="mt-8 grid border-t border-line pt-5 sm:grid-cols-[4rem_1fr]">
          <h2 className="text-2xl font-bold text-soft">{L}</h2>
          <dl className="space-y-5">{ts.map((g) => { const l = bySlug(g.lesson); return (
            <div key={g.term} className="avoid-break"><dt className="font-display text-lg font-semibold">{g.term}</dt><dd className="max-w-[66ch] leading-relaxed">{g.def} {l && <Link to={`/learn/${l.slug}`} className="whitespace-nowrap text-sm text-brand-ink underline underline-offset-3">Lesson {code(l)}</Link>}</dd></div>) })}</dl>
        </section>
      ))}
      {!groups.length && <p className="mt-8 text-soft">No term matches “{q}”.</p>}
    </Page>
  )
}

export const PitchPage = () => <Page title="Pitch builder" intro="Answer six questions. The worksheet assembles a one-liner, a spoken pitch and a cold email you can copy."><PitchBuilder /></Page>

export const Reading = () => (
  <Page title="Reading and watchlist" intro="A short list, with what each item is good for and what to be careful about.">
    {reading.map((g) => (
      <section key={g.group} className="mt-10 first:mt-0"><h2 className="text-2xl font-semibold">{g.group}</h2>
        <ul className="mt-3 border-t border-line">{g.items.map((b) => (
          <li key={b.title} className="avoid-break grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[17rem_1fr]">
            <div><p className="font-semibold leading-snug">{b.url ? <a href={b.url} target="_blank" rel="noreferrer" className="text-brand-ink underline underline-offset-3">{b.title}</a> : b.title}</p><p className="text-sm text-soft">{b.by}</p></div>
            <p className="leading-relaxed">{b.why}{b.care && <span className="mt-1 block text-sm text-soft"><b>Careful:</b> {b.care}</span>}</p>
          </li>))}</ul></section>
    ))}
  </Page>
)

export function PrintAll() {
  const [bodies, setBodies] = useState<ComponentType[] | null>(null)
  useEffect(() => { let live = true; Promise.all(lessons.map(loadBody)).then((b) => live && setBodies(b.map((x) => x.default))); return () => { live = false } }, [])
  return (
    <main id="main" className="mx-auto max-w-4xl px-4 pb-24 pt-10 sm:px-6">
      <div className="no-print mb-10 flex flex-wrap items-center gap-4 rounded-xl border border-line bg-panel p-4">
        <p className="flex-1">{bodies ? 'The whole handbook is below. Choose “Save as PDF” in the print window.' : 'Loading all lessons…'}</p>
        <button disabled={!bodies} onClick={() => print()} className="flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 font-semibold text-on-brand disabled:opacity-50"><Printer size={17} aria-hidden /> Print or save PDF</button>
      </div>
      <h1 className="text-5xl font-bold">Zero to Operator</h1><p className="mt-3 text-xl text-soft">Sales, pitching and startup systems</p>
      <ol className="mt-8 space-y-1">{mods.map((m) => <li key={m.id}><span className="mr-3 font-mono text-soft">{pad(m.id)}</span>{m.title}</li>)}</ol>
      {bodies && lessons.map((l, i) => (
        <article key={l.slug} className="print-lesson mt-20 print:mt-0" style={i ? undefined : { breakBefore: 'page' }}>
          <p className="font-mono text-sm text-soft">{code(l)}</p><h1 className="text-3xl font-bold">{l.title}</h1><p className="mt-2 text-lg text-soft">{l.summary}</p>
          <div className="mt-6"><LessonBody l={l} Body={bodies[i]} /></div>
          {l.scripts && <div className="mt-10"><Scripts l={l} /></div>}{l.quiz && <div className="mt-10"><QuickCheck l={l} /></div>}<Sources l={l} />
        </article>
      ))}
    </main>
  )
}

export const NotFound = () => <Page title="Page not found" intro="That lesson or page does not exist."><Link to="/" className="font-semibold text-brand-ink underline">Go to the course index</Link></Page>
