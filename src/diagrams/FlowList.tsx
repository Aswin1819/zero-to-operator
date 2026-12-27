/** Phone layout for a flowchart: side branches sit indented under their question, the longest path carries on down. */
import type { Edge, FlowData, Kind, Node } from './Flow'

const box: Record<Kind, string> = {
  start: 'border-ink bg-ink text-bg font-semibold', step: 'border-line-strong bg-panel', ask: 'border-amber bg-amber-wash font-semibold',
  good: 'border-brand bg-brand-wash', bad: 'border-bad bg-bad-wash',
}
const Card = ({ n }: { n: Node }) => <p className={`rounded-lg border px-3.5 py-2.5 text-[0.95rem] leading-snug ${box[n.kind ?? 'step']}`}>{n.text}</p>
const Tag = ({ children }: { children: string }) => <span className="font-semibold text-ink">{children}</span>
const Down = ({ label }: { label?: string }) => (
  <p className="flex items-center gap-2 py-1.5 pl-3.5 text-sm text-soft">
    <svg width="12" height="18" viewBox="0 0 12 18" aria-hidden><path d="M6 0v15M1.5 10.5 6 15.5l4.5-5" fill="none" stroke="var(--line-strong)" strokeWidth="1.8" /></svg>
    {label && <Tag>{label}</Tag>}
  </p>
)

export function FlowList({ nodes, edges }: Pick<FlowData, 'nodes' | 'edges'>) {
  const node = (id: string) => nodes.find((n) => n.id === id)!
  const out = (id: string) => edges.filter((e) => e.from === id)
  const depth = (id: string): number => Math.max(0, ...out(id).map((e) => 1 + depth(e.to)))

  const branch = (e: Edge, body: React.ReactNode) => (
    <li key={e.to} className="border-l-2 border-line-strong pl-3"><p className="pb-1 text-sm"><Tag>{e.label ?? 'Then'}</Tag></p>{body}</li>
  )
  const walk = (id: string): React.ReactNode => {
    const next = out(id), card = <Card n={node(id)} />
    if (!next.length) return card
    if (next.length === 1) return <>{card}<Down label={next[0].label} />{walk(next[0].to)}</>
    // Every branch leads to the same next step: list the branches, then join.
    const joins = next.map((e) => out(e.to))
    const join = joins.every((j) => j.length === 1 && j[0].to === joins[0][0].to) ? joins[0][0].to : null
    if (join) return <>{card}<ul className="mt-3 space-y-3">{next.map((e) => branch(e, <Card n={node(e.to)} />))}</ul><Down label="Then" />{walk(join)}</>
    const deepest = Math.max(...next.map((e) => depth(e.to)))
    const main = next.filter((e) => depth(e.to) === deepest).length === 1 ? next.find((e) => depth(e.to) === deepest) : undefined
    return <>{card}<ul className="mt-3 space-y-3">{next.filter((e) => e !== main).map((e) => branch(e, walk(e.to)))}</ul>{main && <><Down label={main.label} />{walk(main.to)}</>}</>
  }
  return <>{walk(nodes[0].id)}</>
}
