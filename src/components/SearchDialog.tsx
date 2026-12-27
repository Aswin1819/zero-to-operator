import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { loadSearch, search, snippet, type Hit } from '@/lib/search'

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[]>([])
  const [i, setI] = useState(0)
  const go = useNavigate()
  useEffect(() => { ref.current?.showModal(); loadSearch() }, [])
  useEffect(() => {
    let live = true
    if (q.trim()) search(q.trim()).then((h) => { if (live) { setHits(h); setI(0) } })
    else setHits([])
    return () => { live = false }
  }, [q])
  useEffect(() => { document.getElementById(`hit-${i}`)?.scrollIntoView({ block: 'nearest' }) }, [i])
  const pick = (h?: Hit) => { if (h) { onClose(); go(h.url) } }

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label="Search the course"
      className="mx-auto mt-[10vh] max-sm:mt-3 w-[min(40rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line bg-panel p-0 text-ink shadow-2xl backdrop:bg-black/50">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search size={18} className="text-soft" aria-hidden />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lessons, scripts and glossary" aria-label="Search lessons, scripts and glossary"
          role="combobox" aria-expanded={hits.length > 0} aria-controls="hits" aria-activedescendant={hits.length ? `hit-${i}` : undefined}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(n + 1, hits.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(n - 1, 0)) }
            if (e.key === 'Enter') pick(hits[i])
          }}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-soft" />
        <kbd className="font-mono text-xs text-soft max-md:hidden">Esc</kbd>
        <button onClick={onClose} aria-label="Close search" className="-mr-3 grid size-11 shrink-0 place-items-center text-soft md:hidden"><X size={18} /></button>
      </div>
      <ul id="hits" role="listbox" aria-label="Results" className="max-h-[60dvh] overflow-y-auto overscroll-contain p-2">
        {hits.map((h, n) => (
          <li key={h.id} id={`hit-${n}`} role="option" aria-selected={n === i} onMouseMove={() => setI(n)} onClick={() => pick(h)}
            className={`cursor-pointer rounded-lg px-3 py-2.5 ${n === i ? 'bg-brand-wash' : ''}`}>
            <div className="flex items-baseline justify-between gap-3"><span className="font-semibold">{h.title}</span><span className="shrink-0 text-xs text-soft">{h.kind}</span></div>
            {h.kind !== 'Term' && h.lesson.slice(6) !== h.title && <div className="text-xs text-soft">{h.lesson}</div>}
            <p className="mt-0.5 line-clamp-2 text-sm text-soft">{snippet(h.text, h.terms)}</p>
          </li>
        ))}
      </ul>
      {q.trim() && !hits.length && <p className="px-5 pb-5 text-sm text-soft">Nothing matches “{q}”. Try a shorter word, such as “churn” or “opener”.</p>}
      {!q.trim() && <p className="px-5 pb-5 text-sm text-soft">Try “gatekeeper”, “vesting”, “too expensive” or “payback”.</p>}
    </dialog>
  )
}
