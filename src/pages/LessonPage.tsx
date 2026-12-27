import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, Circle, List, PanelLeft, Printer, X } from 'lucide-react'
import { bySlug, code, lessons, loadBody, mods, pad, type Lesson } from '@/lib/course'
import { set, useStore } from '@/lib/store'
import { LessonBody, QuickCheck, Scripts, Sources } from '@/components/LessonParts'
import { NotFound } from './Appendix'

type Tab = 'lesson' | 'scripts' | 'check'

export default function LessonPage() {
  const l = bySlug(useParams().slug)
  return l ? <Player l={l} /> : <NotFound />
}

function Player({ l }: { l: Lesson }) {
  const s = useStore()
  const go = useNavigate()
  const { hash } = useLocation()
  const [params, setParams] = useSearchParams()
  const [Body, setBody] = useState<ComponentType | null>(null)
  const [drawer, setDrawer] = useState(false)
  const [read, setRead] = useState(0)
  const tab = (params.get('tab') as Tab) ?? 'lesson'
  const at = lessons.indexOf(l)
  const prev = lessons[at - 1], next = lessons[at + 1]
  const mod = mods.find((m) => m.id === l.module)!
  const tabs = useMemo(() => [['lesson', 'Lesson'], ...(l.scripts ? [['scripts', 'Scripts & Templates']] : []), ...(l.quiz ? [['check', 'Quick Check']] : [])] as [Tab, string][], [l])

  useEffect(() => {
    document.title = `${l.title} | Zero to Operator`
    set({ last: l.slug })
    let live = true
    loadBody(l).then((m) => live && setBody(() => m.default))
    return () => { live = false; document.title = 'Zero to Operator' }
  }, [l])
  useEffect(() => {
    if (!Body || !hash) return
    // Wait for fonts, because their arrival changes the height of everything above the target.
    document.fonts.ready.then(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }))
  }, [Body, hash])
  useEffect(() => {
    const on = () => { const h = document.documentElement.scrollHeight - innerHeight; setRead(h > 0 ? Math.min(1, scrollY / h) : 1) }
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [Body, tab])

  useEffect(() => {
    if (!drawer) return
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [drawer])

  const pickTab = (t: Tab) => { setParams(t === 'lesson' ? {} : { tab: t }, { replace: true }); scrollTo({ top: 0, behavior: 'instant' }) }
  const finish = () => {
    set((x) => ({ done: { ...x.done, [l.slug]: Date.now() } }))
    go(next ? `/learn/${next.slug}` : '/')
  }

  return (
    <>
      <div className="no-print fixed inset-x-0 top-0 z-40 h-[3px]" aria-hidden><div className="h-full origin-left bg-amber" style={{ transform: `scaleX(${read})` }} /></div>
      <div className="flex">
        {s.sidebar && <aside className="no-print sticky top-14 hidden h-[calc(100vh-3.5rem)] w-76 shrink-0 overflow-y-auto border-r border-line bg-panel lg:block"><Syllabus l={l} /></aside>}
        {drawer && (
          <div className="no-print fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Syllabus" onKeyDown={(e) => e.key === 'Escape' && setDrawer(false)}>
            <button className="absolute inset-0 bg-black/50" aria-label="Close syllabus" onClick={() => setDrawer(false)} />
            <div className="absolute inset-y-0 left-0 w-[min(20rem,88vw)] overflow-y-auto overscroll-contain bg-panel">
              <button autoFocus onClick={() => setDrawer(false)} aria-label="Close syllabus" className="absolute right-2 top-2 grid size-11 place-items-center"><X size={18} /></button>
              <Syllabus l={l} onPick={() => setDrawer(false)} />
            </div>
          </div>
        )}
        <main id="main" className="min-w-0 flex-1">
          <div className="mx-auto flex max-w-6xl gap-10 px-4 pb-32 pt-6 sm:px-8">
            <article className="min-w-0 flex-1">
              <div className="no-print mb-6 flex items-center gap-1 text-sm text-soft">
                <button onClick={() => (matchMedia('(min-width: 1024px)').matches ? set({ sidebar: !s.sidebar }) : setDrawer(true))} className="-ml-2 flex min-h-11 items-center gap-2 rounded-lg px-2 hover:bg-sunk">
                  <PanelLeft size={17} aria-hidden /> Syllabus
                </button>
                <button onClick={() => print()} className="ml-auto flex min-h-11 items-center gap-2 rounded-lg px-2 hover:bg-sunk"><Printer size={17} aria-hidden /> Print or PDF</button>
              </div>
              <p className="text-sm text-soft">Module {pad(mod.id)}: {mod.title}</p>
              <h1 className="mt-1 text-3xl font-bold leading-tight sm:text-[2.6rem]">{l.title}</h1>
              <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-soft">{l.summary}</p>
              <p className="mt-4 font-mono text-xs text-soft">{code(l)} · {l.minutes} min read{l.drill > 0 && <span className="text-amber-ink"> · {l.drill} min drill</span>} · {l.tags.join(', ')}</p>
              {tabs.length > 1 && (
                <div role="tablist" aria-label="Lesson sections" className="no-print mt-6 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line"
                  onKeyDown={(e) => {
                    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
                    if (!d) return
                    const t = tabs[(tabs.findIndex(([k]) => k === tab) + d + tabs.length) % tabs.length][0]
                    pickTab(t); document.getElementById(`tab-${t}`)?.focus()
                  }}>
                  {tabs.map(([k, label]) => (
                    <button key={k} id={`tab-${k}`} role="tab" aria-selected={tab === k} aria-controls={`panel-${k}`} tabIndex={tab === k ? 0 : -1} onClick={() => pickTab(k)}
                      className={`min-h-11 whitespace-nowrap border-b-2 px-3 text-sm font-medium ${tab === k ? 'border-brand text-brand-ink' : 'border-transparent text-soft hover:text-ink'}`}>{label}</button>
                  ))}
                </div>
              )}
              <div id="panel-lesson" role="tabpanel" aria-labelledby="tab-lesson" className={`mt-8 ${tab === 'lesson' ? '' : 'hidden print:block'}`}>
                {l.headings.length > 1 && (
                  <details className="no-print mb-7 rounded-xl border border-line bg-panel text-sm xl:hidden">
                    <summary className="flex min-h-11 list-none items-center gap-2 px-4 font-semibold [&::-webkit-details-marker]:hidden"><List size={16} aria-hidden /> On this page</summary>
                    <ul className="border-t border-line py-1.5" onClick={(e) => e.currentTarget.closest('details')!.removeAttribute('open')}>
                      {l.headings.map((h) => <li key={h.id}><a href={`#${h.id}`} className={`flex min-h-11 items-center pr-4 text-soft ${h.depth === 3 ? 'pl-8' : 'pl-4'}`}>{h.text}</a></li>)}
                    </ul>
                  </details>
                )}
                {Body ? <LessonBody l={l} Body={Body} /> : <p className="text-soft">Loading lesson…</p>}
                <Sources l={l} />
              </div>
              {l.scripts && <div id="panel-scripts" role="tabpanel" aria-labelledby="tab-scripts" className={`mt-8 ${tab === 'scripts' ? '' : 'hidden print:block'}`}><Scripts l={l} /></div>}
              {l.quiz && <div id="panel-check" role="tabpanel" aria-labelledby="tab-check" className={`mt-8 ${tab === 'check' ? '' : 'hidden print:block'}`}><QuickCheck l={l} /></div>}
            </article>
            {tab === 'lesson' && l.headings.length > 1 && <Toc l={l} ready={!!Body} />}
          </div>
        </main>
      </div>
      <div className={`no-print fixed bottom-0 right-0 z-20 border-t border-line bg-panel left-0 ${s.sidebar ? 'lg:left-76' : ''}`}>
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-8">
          {prev && <Link to={`/learn/${prev.slug}`} aria-label={`Previous lesson: ${prev.title}`} className="grid size-11 shrink-0 place-items-center rounded-lg border border-line hover:border-line-strong"><ChevronLeft size={18} /></Link>}
          <p className="hidden min-w-0 flex-1 truncate text-sm text-soft sm:block">{next ? <>Next: {code(next)} {next.title}</> : 'This is the last lesson.'}</p>
          {s.done[l.slug] && <button onClick={() => set((x) => { const { [l.slug]: _, ...done } = x.done; return { done } })} className="min-h-11 whitespace-nowrap rounded-lg px-3 text-sm text-soft hover:bg-sunk">Mark not done</button>}
          <button onClick={finish} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-on-brand hover:opacity-90 sm:flex-none">
            {!s.done[l.slug] && <Check size={17} aria-hidden />}{s.done[l.slug] ? (next ? 'Next Lesson' : 'Back to Course') : next ? <><span className="sm:hidden">Complete & Next Lesson</span><span className="max-sm:hidden">Mark Lesson Complete & Next Lesson</span></> : 'Mark Lesson Complete'}{s.done[l.slug] && <ArrowRight size={17} aria-hidden />}
          </button>
        </div>
      </div>
    </>
  )
}

function Syllabus({ l, onPick }: { l: Lesson; onPick?: () => void }) {
  const { done } = useStore()
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    // Move only the sidebar. scrollIntoView would also scroll the page and fight with #anchors.
    const el = nav.current?.querySelector<HTMLElement>('[data-current]'), box = nav.current?.parentElement
    if (el && box) box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
  }, [])
  return (
    <nav ref={nav} aria-label="Syllabus" className="py-3">
      <p className="px-4 pb-2 pt-1 text-sm text-soft">{lessons.filter((x) => done[x.slug]).length} of {lessons.length} lessons complete</p>
      {mods.map((m) => (
        <details key={m.id} open={m.id === l.module} className="border-t border-line">
          <summary className="flex min-h-11 list-none items-center gap-3 px-4 py-2 text-sm font-semibold hover:bg-sunk [&::-webkit-details-marker]:hidden">
            <span className="font-mono text-xs text-soft">{pad(m.id)}</span><span className="flex-1 leading-snug">{m.title}</span>
            <span className="font-mono text-xs font-normal text-soft">{m.lessons.filter((x) => done[x.slug]).length}/{m.lessons.length}</span>
          </summary>
          <ol className="pb-3">
            {m.lessons.map((x) => (
              <li key={x.slug}>
                <Link to={`/learn/${x.slug}`} onClick={onPick} aria-current={x === l ? 'page' : undefined} data-current={x === l ? '' : undefined}
                  className={`flex min-h-11 items-start gap-2.5 px-4 py-2 text-sm leading-snug ${x === l ? 'bg-brand-wash font-semibold text-brand-ink' : 'text-soft hover:bg-sunk hover:text-ink'}`}>
                  {done[x.slug] ? <Check size={16} className="mt-0.5 shrink-0 text-brand-ink" aria-label="Completed" /> : <Circle size={14} className="mx-px mt-1 shrink-0 text-line-strong" aria-label="Not completed" />}
                  <span className="flex-1">{x.title}</span><span className="font-mono text-xs font-normal">{x.minutes}m</span>
                </Link>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </nav>
  )
}

function Toc({ l, ready }: { l: Lesson; ready: boolean }) {
  const [cur, setCur] = useState('')
  useEffect(() => {
    if (!ready) return
    const on = () => {
      const above = l.headings.filter((h) => (document.getElementById(h.id)?.getBoundingClientRect().top ?? 1e9) < 130)
      setCur(above.at(-1)?.id ?? l.headings[0].id)
    }
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [l, ready])
  return (
    <aside className="no-print sticky top-24 hidden max-h-[calc(100vh-11rem)] w-52 shrink-0 self-start overflow-y-auto text-sm xl:block">
      <p className="flex items-center gap-2 font-semibold"><List size={15} aria-hidden /> On this page</p>
      <ul className="mt-3 border-l border-line">
        {l.headings.map((h) => (
          <li key={h.id}><a href={`#${h.id}`} aria-current={cur === h.id ? 'true' : undefined}
            className={`-ml-px block border-l-2 py-1.5 leading-snug ${h.depth === 3 ? 'pl-6' : 'pl-3'} ${cur === h.id ? 'border-brand font-medium text-brand-ink' : 'border-transparent text-soft hover:text-ink'}`}>{h.text}</a></li>
        ))}
      </ul>
    </aside>
  )
}
