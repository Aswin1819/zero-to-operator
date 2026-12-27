import { Children, isValidElement, useState, type ComponentType, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { MDXProvider } from '@mdx-js/react'
import { Check, ExternalLink, Info, Lightbulb, Scale, TriangleAlert, X } from 'lucide-react'
import { allSources, type Lesson } from '@/lib/course'
import { set, useStore } from '@/lib/store'
import { Chain, Flow, Funnel, Loop } from '@/diagrams/Flow'
import * as flows from '@/diagrams/data'
import { CashVsProfit, ChannelMap, Vesting } from '@/diagrams/charts'
import { Commission, FunnelPlanner, Sprint, UnitEconomics } from '@/widgets/widgets'
import { CopyButton } from '@/widgets/fields'

/** Evidence tiers. Every factual claim in the course carries one. */
const tiers = {
  P: ['Primary', 'A filing, regulator, court or the organisation itself', 'text-brand-ink bg-brand-wash'],
  S: ['Secondary', 'Reputable reporting or reference work', 'text-blue bg-blue-wash'],
  A: ['Anecdotal', 'A founder, vendor or author describing their own story, or a single source', 'text-amber-ink bg-amber-wash'],
  U: ['Unverified', 'We could not confirm this', 'text-bad bg-bad-wash'],
} as const
type Tier = keyof typeof tiers

const makeCite = (l: Lesson) => function Cite({ id, t }: { id: string; t: Tier }) {
  const n = l.cites.indexOf(id) + 1
  return <a href={`#src-${l.slug}-${n}`} title={`${tiers[t][0]}: ${allSources[id]?.title}`} aria-label={`Source ${n}, ${tiers[t][0]}`}
    className={`mx-0.5 inline-block rounded px-1 align-[0.15em] font-mono text-[0.68rem] font-semibold leading-[1.35rem] no-underline ${tiers[t][2]}`}>{n}{t}</a>
}
const Unverified = ({ children }: { children?: ReactNode }) => <span className="rounded bg-bad-wash px-1.5 py-0.5 text-[0.85em] font-medium text-bad">{children ?? 'Unverified'}</span>

const kinds = {
  note: [Info, 'border-blue bg-blue-wash', 'text-blue'], tip: [Lightbulb, 'border-brand bg-brand-wash', 'text-brand-ink'],
  warn: [TriangleAlert, 'border-amber bg-amber-wash', 'text-amber-ink'], ethics: [Scale, 'border-ink bg-sunk', 'text-ink'],
} as const
function Callout({ kind = 'note', title, children }: { kind?: keyof typeof kinds; title: string; children: ReactNode }) {
  const [Icon, box, ink] = kinds[kind]
  return (
    <aside className={`avoid-break rounded-r-lg border-l-4 px-4 py-3.5 text-[0.97rem] leading-relaxed ${box}`}>
      <p className={`flex items-center gap-2 font-semibold ${ink}`}><Icon size={17} aria-hidden />{title}</p>
      <div className="mt-1.5 max-w-[68ch] space-y-2 [&_li+li]:mt-1 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline">{children}</div>
    </aside>
  )
}

const Compare = ({ children }: { children: ReactNode }) => {
  const n = Children.toArray(children).filter(isValidElement).length
  return <div className={`grid gap-4 ${n === 3 ? 'md:grid-cols-3' : 'sm:grid-cols-2'}`}>{children}</div>
}
const Side = ({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) => (
  <section className="avoid-break rounded-xl border border-line bg-panel p-4 text-[0.97rem] leading-relaxed">
    <p className="font-display text-lg font-semibold leading-snug">{title}</p>{sub && <p className="text-sm text-soft">{sub}</p>}
    <div className="mt-2.5 space-y-2 [&_li+li]:mt-1 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
  </section>
)
/** Header card for case studies: rows of [label, value]. */
const Facts = ({ rows }: { rows: [string, string][] }) => (
  <dl className="avoid-break grid grid-cols-1 overflow-hidden rounded-xl border border-line bg-panel sm:grid-cols-2">
    {rows.map(([k, v]) => <div key={k} className="border-b border-line px-4 py-3 last:border-0 sm:odd:border-r"><dt className="text-sm text-soft">{k}</dt><dd className="font-medium leading-snug">{v}</dd></div>)}
  </dl>
)
const Table = (p: object) => <div className="table-wrap" tabIndex={0} role="group" aria-label="Table, scrollable"><table {...p} /></div>
const A = ({ href = '', children, ...p }: { href?: string; children?: ReactNode }) =>
  /^https?:/.test(href) ? <a href={href} target="_blank" rel="noreferrer" {...p}>{children}</a> : href.startsWith('/') ? <Link to={href} {...p}>{children}</Link> : <a href={href} {...p}>{children}</a>

const named = (d: Parameters<typeof Flow>[0]) => () => <Flow {...d} />
const shared = {
  Callout, Compare, Side, Facts, Unverified, Chain, Funnel, Loop, CashVsProfit, ChannelMap, Vesting, Commission, FunnelPlanner, Sprint, UnitEconomics, table: Table, a: A,
  ColdCallFlow: named(flows.coldCall), ObjectionTree: named(flows.objections), StayOrJump: named(flows.stayOrJump), DiscoveryFlow: named(flows.discoveryOrPitch), FailureFlow: named(flows.scaleGate), MvpFlow: named(flows.mvp),
}

export function LessonBody({ l, Body }: { l: Lesson; Body: ComponentType }) {
  const [components] = useState(() => ({ ...shared, Cite: makeCite(l) }) as Record<string, ComponentType<any>>)
  return <MDXProvider components={components}><div className="prose"><Body /></div></MDXProvider>
}

export function Sources({ l }: { l: Lesson }) {
  if (!l.cites.length) return null
  return (
    <section aria-labelledby={`sources-${l.slug}`} className="mt-14 border-t border-line pt-6 text-sm">
      <h2 id={`sources-${l.slug}`} className="text-lg font-semibold">Sources</h2>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-soft">{Object.entries(tiers).map(([k, [n, d, c]]) => <span key={k}><b className={`rounded px-1 font-mono text-xs ${c}`}>{k}</b> {n}: {d.toLowerCase()}</span>)}</p>
      <ol className="mt-4 space-y-2">
        {l.cites.map((id, i) => {
          const s = allSources[id]
          return <li key={id} id={`src-${l.slug}-${i + 1}`} className="flex gap-3 rounded target:bg-amber-wash"><span className="w-5 shrink-0 text-right font-mono text-xs leading-5 text-soft">{i + 1}</span>
            <span className="min-w-0"><a href={s.url} target="_blank" rel="noreferrer" className="text-brand-ink underline underline-offset-3">{s.title}<ExternalLink size={12} className="no-print ml-1 inline" aria-label="(opens in a new tab)" /></a>{s.note && <span className="text-soft"> {s.note}</span>}<span className="hidden break-all text-soft print:block">{s.url}</span></span></li>
        })}
      </ol>
    </section>
  )
}

export function Scripts({ l }: { l: Lesson }) {
  return (
    <div className="space-y-5">
      <h2 className="hidden text-xl font-semibold print:block">Scripts and templates</h2>
      <p className="max-w-[68ch] text-soft">Replace everything in [brackets]. Say it out loud twice and change any word you would never use yourself.</p>
      {l.scripts!.map((s) => (
        <section key={s.title} className="avoid-break rounded-xl border border-line bg-panel">
          <div className="flex items-center justify-between gap-3 border-b border-line py-2 pl-4 pr-2"><div><h3 className="font-display font-semibold">{s.title}</h3><p className="text-xs text-soft">{s.channel}</p></div><CopyButton text={s.body.trim()} /></div>
          <p className="whitespace-pre-wrap break-words px-4 py-4 leading-relaxed">{s.body.trim()}</p>
          {s.note && <p className="border-t border-line px-4 py-3 text-sm text-soft">{s.note}</p>}
        </section>
      ))}
    </div>
  )
}

export function QuickCheck({ l }: { l: Lesson }) {
  const { quiz } = useStore()
  const picks = quiz[l.slug] ?? []
  const qs = l.quiz!
  const answered = qs.filter((_, i) => picks[i] != null).length
  const right = qs.filter((q, i) => picks[i] === q.answer).length
  const choose = (i: number, o: number) => set((s) => { const p = [...(s.quiz[l.slug] ?? [])]; p[i] = o; return { quiz: { ...s.quiz, [l.slug]: p } } })
  return (
    <div className="space-y-8">
      <h2 className="hidden text-xl font-semibold print:block">Quick check</h2>
      {qs.map((q, i) => {
        const p = picks[i]
        return (
          <fieldset key={i} className="avoid-break">
            <legend className="max-w-[62ch] font-display text-lg font-semibold leading-snug">{i + 1}. {q.q}</legend>
            <div className="mt-3 max-w-2xl space-y-2">
              {q.options.map((o, n) => {
                const show = p != null && (n === q.answer || n === p), ok = n === q.answer
                return (
                  <button key={n} onClick={() => choose(i, n)} disabled={p != null} aria-pressed={p === n}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-left disabled:cursor-default print:border-line print:bg-transparent ${show ? (ok ? 'border-brand bg-brand-wash' : 'border-bad bg-bad-wash') : 'border-line bg-panel enabled:hover:border-line-strong'}`}>
                    <span className="flex-1">{o}</span>{show && (ok ? <Check size={18} className="no-print text-brand-ink" aria-label="Correct answer" /> : <X size={18} className="no-print text-bad" aria-label="Your answer, incorrect" />)}
                  </button>)
              })}
            </div>
            <p className="mt-2 hidden text-sm print:block"><b>Answer:</b> {q.options[q.answer].replace(/[.]$/, "")}. {q.why}</p>
            {p != null && <p role="status" className="no-print mt-3 max-w-2xl leading-relaxed"><b>{p === q.answer ? 'Correct.' : 'Not quite.'}</b> {q.why}</p>}
          </fieldset>
        )
      })}
      {answered > 0 && <p className="no-print flex items-center gap-4 border-t border-line pt-5 font-medium">{right} of {answered} correct
        <button onClick={() => set((s) => ({ quiz: { ...s.quiz, [l.slug]: [] } }))} className="min-h-10 rounded-lg border border-line px-4 text-sm hover:border-line-strong">Try again</button></p>}
    </div>
  )
}
