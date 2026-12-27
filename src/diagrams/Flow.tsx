/** Small declarative flowchart: place nodes on a col/row grid, connect them by id. */
import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { useWidth } from '@/lib/useWidth'
import { FlowList } from './FlowList'

export type Kind = 'start' | 'step' | 'ask' | 'good' | 'bad'
export interface Node { id: string; col: number; row: number; text: string; kind?: Kind }
export interface Edge { from: string; to: string; label?: string; via?: 'left' | 'right' }
export interface FlowData { title: string; desc: string; nodes: Node[]; edges: Edge[] }

const W = 204, H = 80, GX = 44, GY = 48, PAD = 14
const fill: Record<Kind, [string, string, string]> = {
  start: ['var(--ink)', 'var(--ink)', 'var(--bg)'],
  step: ['var(--panel)', 'var(--line-strong)', 'var(--ink)'],
  ask: ['var(--amber-wash)', 'var(--amber)', 'var(--ink)'],
  good: ['var(--brand-wash)', 'var(--brand)', 'var(--ink)'],
  bad: ['var(--bad-wash)', 'var(--bad)', 'var(--ink)'],
}

export function wrap(text: string, max: number) {
  const lines: string[] = ['']
  for (const w of text.split(' ')) {
    const cur = lines[lines.length - 1]
    if (cur && (cur + ' ' + w).length > max) lines.push(w)
    else lines[lines.length - 1] = cur ? cur + ' ' + w : w
  }
  return lines
}

export function Lines({ text, x, y, max, size = 13, color = 'var(--ink)', weight = 500 }: { text: string; x: number; y: number; max: number; size?: number; color?: string; weight?: number }) {
  const ls = wrap(text, max), lh = size * 1.28
  return (
    <text textAnchor="middle" fill={color} fontSize={size} fontWeight={weight}>
      {ls.map((l, i) => <tspan key={i} x={x} y={y + size * 0.36 + (i - (ls.length - 1) / 2) * lh}>{l}</tspan>)}
    </text>
  )
}

export function Figure({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <figure className="not-prose overflow-hidden rounded-xl border border-line bg-panel">
      <figcaption className="border-b border-line px-4 py-2.5 font-display text-[0.95rem] font-semibold">{title}</figcaption>
      <div className="p-3 sm:p-4">{children}</div>
      {note && <p className="border-t border-line px-4 py-2.5 text-sm leading-relaxed text-soft">{note}</p>}
    </figure>
  )
}

export function Flow({ title, desc, nodes, edges }: FlowData) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const at = Object.fromEntries(nodes.map((n) => {
    const x = PAD + n.col * (W + GX), y = PAD + n.row * (H + GY)
    return [n.id, { x, y, cx: x + W / 2, cy: y + H / 2, kind: n.kind }]
  }))
  const loops = edges.some((e) => e.via)
  const side = loops ? 46 : 0
  const w = Math.max(...nodes.map((n) => at[n.id].x)) + W + PAD
  const h = Math.max(...nodes.map((n) => at[n.id].y)) + H + PAD

  const route = (e: Edge) => {
    const a = at[e.from], b = at[e.to]
    if (e.via) {
      const s = e.via === 'left' ? -1 : 1
      const ax = s < 0 ? a.x : a.x + W, bx = s < 0 ? b.x : b.x + W
      const ox = s < 0 ? Math.min(a.x, b.x) - 22 : Math.max(a.x, b.x) + W + 22
      return { d: `M${ax} ${a.cy}H${ox}V${b.cy}H${bx - s * -5}`, lx: ox, ly: (a.cy + b.cy) / 2 }
    }
    if (Math.abs(a.y - b.y) < 1) {
      const r = b.x > a.x
      return { d: `M${r ? a.x + W : a.x} ${a.cy}H${r ? b.x - 5 : b.x + W + 5}`, lx: r ? (a.x + W + b.x) / 2 : (a.x + b.x + W) / 2, ly: a.cy - 13 }
    }
    if (Math.abs(a.cx - b.cx) < 1) return { d: `M${a.cx} ${a.y + H}V${b.y - 5}`, lx: a.cx, ly: a.y + H + 20 }
    if (a.kind === 'ask' && Math.abs(a.cx - b.cx) > W / 2 + 20) {
      const r = b.cx > a.cx
      return { d: `M${r ? a.x + W : a.x} ${a.cy}H${b.cx}V${b.y - 5}`, lx: b.cx, ly: a.y + H + (b.y - a.y - H) / 2 - 5 }
    }
    const my = b.y - GY / 2
    return { d: `M${a.cx} ${a.y + H}V${my}H${b.cx}V${b.y - 5}`, lx: b.cx, ly: my }
  }

  // Below this scale the 14px labels drop under about 10px, so switch to the list layout.
  if (width < w * 0.72) return <Figure title={title}><div ref={ref}><FlowList nodes={nodes} edges={edges} /></div></Figure>
  return (
    <Figure title={title}>
      <div ref={ref}>
        <svg viewBox={`${-side} 0 ${w + side * 2} ${h}`} role="img" aria-label={desc} className="mx-auto block h-auto w-full" style={{ maxWidth: w + side * 2 }}>
          <defs><marker id="arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z" fill="var(--line-strong)" /></marker></defs>
          {edges.map((e, i) => <path key={i} d={route(e).d} fill="none" stroke="var(--line-strong)" strokeWidth="1.6" strokeLinejoin="round" markerEnd="url(#arr)" />)}
          {nodes.map((n) => {
            const { x, y, cx, cy } = at[n.id], k = n.kind ?? 'step', [bg, bd, fg] = fill[k], c = 13
            return (
              <g key={n.id}>
                {k === 'ask'
                  ? <path d={`M${x + c} ${y}H${x + W - c}L${x + W} ${cy}L${x + W - c} ${y + H}H${x + c}L${x} ${cy}Z`} fill={bg} stroke={bd} strokeWidth="1.6" />
                  : <rect x={x} y={y} width={W} height={H} rx={k === 'start' ? 22 : 9} fill={bg} stroke={bd} strokeWidth="1.4" />}
                <Lines text={n.text} x={cx} y={cy} max={k === 'ask' ? 23 : 26} size={14} color={fg} />
              </g>
            )
          })}
          {edges.map((e, i) => {
            if (!e.label) return null
            const { lx, ly } = route(e), lw = e.label.length * 6.6 + 12
            return <g key={i}><rect x={lx - lw / 2} y={ly - 9.5} width={lw} height={19} rx={5} fill="var(--panel)" /><text x={lx} y={ly + 4} textAnchor="middle" fontSize="12" fontWeight="650" fill="var(--soft)">{e.label}</text></g>
          })}
        </svg>
      </div>
    </Figure>
  )
}

/** Steps on an ellipse with direction arrows, for processes that repeat. */
export function Loop({ title, desc, steps, center, note }: { title: string; desc: string; steps: string[]; center: string; note?: string }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const w = 720, h = 400, rx = 262, ry = 146, cx = w / 2, cy = h / 2, n = steps.length
  const p = (a: number) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as const
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n
  if (width < 540) return (
    <Figure title={title} note={note}>
      <div ref={ref}>
        <p className="mb-3 font-semibold">{center}</p>
        <ol className="space-y-2">{steps.map((s, i) => <li key={i} className="flex items-baseline gap-3 rounded-lg border border-brand px-3.5 py-2.5 text-[0.95rem] leading-snug"><span className="font-mono text-xs font-bold text-brand-ink">{i + 1}</span>{s}</li>)}</ol>
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-amber-ink"><RotateCcw size={15} aria-hidden /> Back to step 1</p>
      </div>
    </Figure>
  )
  return (
    <Figure title={title} note={note}>
      <div ref={ref}>
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={desc} className="mx-auto block h-auto w-full" style={{ maxWidth: w }}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="var(--line-strong)" strokeWidth="1.6" />
          {steps.map((_, i) => {
            const a = ang(i + 0.5), [x, y] = p(a), t = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * (180 / Math.PI)
            return <path key={i} d="M-6 -6 7 0 -6 6z" fill="var(--amber)" transform={`translate(${x} ${y}) rotate(${t})`} />
          })}
          <Lines text={center} x={cx} y={cy} max={26} size={15} weight={650} />
          {steps.map((s, i) => {
            const [x, y] = p(ang(i))
            return <g key={i}><rect x={x - 91} y={y - 36} width={182} height={72} rx={9} fill="var(--panel)" stroke="var(--brand)" strokeWidth="1.4" />
              <text x={x - 80} y={y - 18} fontSize="11" fontFamily="var(--font-mono)" fill="var(--brand-ink)" fontWeight="700">{i + 1}</text><Lines text={s} x={x} y={y + 2} max={24} /></g>
          })}
        </svg>
      </div>
    </Figure>
  )
}

/** Bars drawn to true scale, with the step-to-step conversion written beside them. */
export function Funnel({ title, stages, note }: { title: string; stages: { label: string; value: number; hint?: string }[]; note?: string }) {
  const top = stages[0].value
  return (
    <Figure title={title} note={note}>
      <ol className="space-y-3">
        {stages.map((s, i) => (
          <li key={s.label} title={i ? `${s.value} of ${stages[i - 1].value} (${pct(s.value, stages[i - 1].value)})` : undefined}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm"><span className="font-semibold">{s.label}{s.hint && <span className="font-normal text-soft"> {s.hint}</span>}</span>
              <span className="font-mono text-soft">{i > 0 && `${pct(s.value, stages[i - 1].value)} of previous · `}<b className="text-base text-ink">{s.value % 1 ? s.value.toFixed(1) : s.value.toLocaleString('en-IN')}</b></span></div>
            <div className="mt-1 h-3.5"><div className="h-full min-w-1 rounded-r-[4px] bg-brand" style={{ width: `${(s.value / top) * 100}%` }} /></div>
          </li>
        ))}
      </ol>
    </Figure>
  )
}
const pct = (a: number, b: number) => { const x = b ? (a / b) * 100 : 0; return `${x < 10 && x % 1 ? x.toFixed(1) : Math.round(x)}%` }

/** Left-to-right mechanism used by every case study. Stacks on small screens. */
export function Chain({ title, items }: { title: string; items: string[] }) {
  return (
    <Figure title={title}>
      <ol className="flex flex-col gap-1 md:flex-row md:items-stretch">
        {items.map((t, i) => (
          <li key={i} className="flex flex-1 flex-col items-center gap-1 md:flex-row">
            {i > 0 && <span aria-hidden className="rotate-90 text-amber md:rotate-0"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M1 8h12M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg></span>}
            <span className="flex w-full flex-1 items-center justify-center self-stretch rounded-lg border border-line bg-sunk px-3 py-3 text-center text-sm font-medium leading-snug">{t}</span>
          </li>
        ))}
      </ol>
    </Figure>
  )
}
