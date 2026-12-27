import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, Circle, Printer } from 'lucide-react'
import { bySlug, code, lessons, mods, pad, tags, type Tag } from '@/lib/course'
import { resetProgress, useStore } from '@/lib/store'

const mins = (ls: { minutes: number }[]) => ls.reduce((n, l) => n + l.minutes, 0)

export default function Home() {
  const s = useStore()
  const [tag, setTag] = useState<Tag | null>(null)
  const done = lessons.filter((l) => s.done[l.slug]).length
  const pct = Math.round((done / lessons.length) * 100)
  const last = bySlug(s.last)
  const next = (last && !s.done[last.slug] ? last : lessons.find((l) => !s.done[l.slug])) ?? lessons[0]
  const shown = mods.map((m) => ({ ...m, match: m.lessons.filter((l) => !tag || l.tags.includes(tag)) })).filter((m) => m.match.length)

  return (
    <main id="main" className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      <div className="grid items-end gap-8 lg:grid-cols-[1fr_20rem]">
        <div>
          <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">Sales, pitching and startup systems, starting from zero</h1>
          <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-soft">
            For someone with no money, no network and no track record yet. Learn to sell, get hired at a startup, understand the numbers, then find a problem worth building for.
          </p>
          <p className="mt-4 font-mono text-sm text-soft">{mods.length} modules · {lessons.length} lessons · {Math.round(mins(lessons) / 60)}h reading · {Math.round(lessons.reduce((n, l) => n + l.drill, 0) / 60)}h of drills</p>
        </div>
        <section aria-label="Your progress" className="rounded-xl border border-line bg-panel p-5">
          <div className="flex items-baseline justify-between"><span className="font-display text-4xl font-bold">{pct}%</span><span className="text-sm text-soft">{done} of {lessons.length} lessons</span></div>
          <div role="progressbar" aria-label="Course completion" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-sunk"><div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${pct}%` }} /></div>
          <Link to={`/learn/${next.slug}`} className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-lg bg-brand px-4 py-2.5 font-semibold text-on-brand hover:opacity-90">
            <span>{done || last ? `Continue ${code(next)}` : 'Start the first lesson'}</span><ArrowRight size={18} aria-hidden />
          </Link>
          <p className="mt-2 text-sm text-soft">{next.title}</p>
        </section>
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-2" role="group" aria-label="Filter lessons by topic">
        {[null, ...tags].map((t) => (
          <button key={t ?? 'all'} aria-pressed={tag === t} onClick={() => setTag(t)}
            className={`min-h-11 rounded-full border px-4 text-sm ${tag === t ? 'border-ink bg-ink font-semibold text-bg' : 'border-line bg-panel text-soft hover:border-line-strong hover:text-ink'}`}>
            {t ?? 'All topics'} <span className="font-mono text-xs opacity-75">{t ? lessons.filter((l) => l.tags.includes(t)).length : lessons.length}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 border-t border-line">
        {shown.map((m) => {
          const d = m.lessons.filter((l) => s.done[l.slug]).length
          const drill = m.lessons.reduce((n, l) => n + l.drill, 0)
          return (
            <details key={`${m.id}-${tag}`} open={!!tag || m.id === next.module} className="group border-b border-line">
              <summary className="grid list-none grid-cols-[2.75rem_1fr_auto] items-start gap-x-3 py-6 sm:grid-cols-[4.5rem_1fr_auto] [&::-webkit-details-marker]:hidden">
                <span className={`font-mono text-2xl font-medium leading-8 sm:text-3xl ${d === m.lessons.length ? 'text-brand-ink' : 'text-soft'}`}>{pad(m.id)}</span>
                <span className="min-w-0">
                  <span className="block font-display text-xl font-semibold leading-8 group-hover:text-brand-ink sm:text-2xl">{m.title}</span>
                  <span className="mt-1 block max-w-[62ch] text-soft">{m.summary}</span>
                  <span className="mt-2.5 block font-mono text-xs text-soft">
                    {m.lessons.length} lessons · {mins(m.lessons)}m read{drill > 0 && ` · ${drill >= 120 ? `${Math.round(drill / 60)}h` : `${drill}m`} drills`} · {d}/{m.lessons.length} done
                  </span>
                </span>
                <ChevronRight size={20} aria-hidden className="mt-1.5 text-soft transition-transform group-open:rotate-90" />
              </summary>
              <ol className="mb-6 overflow-hidden rounded-xl border border-line bg-panel sm:ml-[5.25rem]">
                {m.match.map((l) => (
                  <li key={l.slug} className="border-line not-first:border-t">
                    <Link to={`/learn/${l.slug}`} className="grid min-h-12 grid-cols-[1.25rem_1fr_auto] items-center gap-3 px-4 py-3 hover:bg-brand-wash">
                      {s.done[l.slug] ? <Check size={18} className="text-brand-ink" aria-label="Completed" /> : <Circle size={16} className="text-line-strong" aria-label="Not completed" />}
                      <span className="min-w-0"><span className="mr-2.5 font-mono text-xs text-soft">{code(l)}</span><span className="font-medium">{l.title}</span>
                        <span className="mt-0.5 block text-xs text-soft">{l.tags.join(', ')}</span></span>
                      <span className="text-right font-mono text-xs leading-5 text-soft">{l.minutes}m read{l.drill > 0 && <span className="block text-amber-ink">{l.drill}m drill</span>}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </details>
          )
        })}
      </div>

      <footer className="mt-10 flex flex-wrap items-start justify-between gap-6 text-sm text-soft">
        <p className="max-w-[60ch]">Starting point: BroMafia, <a className="underline underline-offset-3" href="https://www.youtube.com/watch?v=NqV6jFThZ6g">“How to Start with No Money?”</a>. This is an independent expansion, not affiliated with the channel. Facts were checked on 27 December 2026. Progress is saved only in this browser.</p>
        <div className="flex gap-2">
          <Link to="/print" className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel px-4 hover:border-line-strong"><Printer size={16} aria-hidden /> Full handbook PDF</Link>
          <button onClick={() => confirm('Clear completed lessons, sprint days and quiz answers on this device?') && resetProgress()} className="min-h-11 rounded-lg px-4 hover:bg-sunk">Reset progress</button>
        </div>
      </footer>
    </main>
  )
}
