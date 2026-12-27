import { useState } from 'react'
import { Figure } from './Flow'
import { Field } from '@/widgets/fields'
import { useWidth } from '@/lib/useWidth'

/** Under this width the charts redraw at phone size, so labels stay readable without scrolling. */
const PHONE = 520

/** Worked example from lesson 06.01. Values in ₹ thousand. */
const months = [1, 2, 3, 4, 5, 6]
const profit = [50, 100, 150, 200, 250, 300]
const bank = [50, -100, -50, 0, 50, 100]
export function CashVsProfit() {
  const [m, setM] = useState<number | null>(null)
  const [ref, width] = useWidth<HTMLDivElement>()
  const phone = width < PHONE, gap = phone ? 54 : 104, end = phone ? 340 : 600
  const X = (i: number) => 56 + i * gap, Y = (v: number) => 24 + (320 - v) * 0.5
  const line = (d: number[]) => d.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join('')
  const series = [['Cumulative profit', profit, 'var(--brand)', ''], ['Money in the bank', bank, 'var(--amber)', '6 4']] as const
  return (
    <Figure title="Profitable every month, overdrawn in month 2" note="₹ thousand. Same company, same six months. The full numbers are in the table in this section.">
      <div className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">{series.map(([n, d, c, dash]) => <span key={n} className="flex items-center gap-2"><svg width="24" height="4" aria-hidden><path d="M0 2h24" stroke={c} strokeWidth="3" strokeDasharray={dash} /></svg>{n}{m !== null && <b className="font-mono">{d[m]}</b>}</span>)}
        {m !== null && <span className="text-soft">Month {months[m]}</span>}</div>
      <div ref={ref}><svg viewBox={`0 0 ${phone ? 344 : 740} 262`} role="img" aria-label="Cumulative profit rises steadily from 50 to 300 thousand rupees. The bank balance falls from 50 to minus 100 in month 2, then recovers to 100 by month 6." className="block w-full" onMouseLeave={() => setM(null)}>
        {[-100, 0, 100, 200, 300].map((v) => <g key={v}><path d={`M44 ${Y(v)}H${end}`} stroke={v ? 'var(--line)' : 'var(--line-strong)'} /><text x="36" y={Y(v) + 4} textAnchor="end" fontSize={phone ? 12.5 : 11} fill="var(--soft)">{v}</text></g>)}
        {months.map((n, i) => <text key={n} x={X(i)} y="256" textAnchor="middle" fontSize={phone ? 12.5 : 11} fill="var(--soft)">M{n}</text>)}
        {m !== null && <path d={`M${X(m)} 24V${Y(-100)}`} stroke="var(--line-strong)" />}
        {series.map(([n, d, c, dash]) => <g key={n}><path d={line(d)} fill="none" stroke={c} strokeWidth="2.2" strokeDasharray={dash} />{d.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="4.5" fill={c} stroke="var(--panel)" strokeWidth="2" />)}
          {!phone && <text x={X(5) + 14} y={Y(d[5]) + 4} fontSize="12" fontWeight="600" fill="var(--ink)">{n === 'Cumulative profit' ? 'Profit so far' : 'In the bank'}</text>}</g>)}
        {months.map((_, i) => <rect key={i} x={X(i) - gap / 2} y="10" width={gap} height="236" fill="transparent" onMouseEnter={() => setM(i)} onClick={() => setM(i)} />)}
      </svg></div>
    </Figure>
  )
}

const vestedAt = (m: number) => (m < 12 ? 0 : Math.min(100, (m / 48) * 100))
export function Vesting() {
  const [m, setM] = useState(18)
  const [grant, setGrant] = useState(4800)
  const [ref, width] = useWidth<HTMLDivElement>()
  const phone = width < PHONE
  const X = (x: number) => 44 + x * (phone ? 5.8 : 13), Y = (p: number) => 20 + (100 - p) * 1.8
  let d = `M${X(0)} ${Y(0)}H${X(12)}V${Y(25)}`
  for (let i = 13; i <= 48; i++) d += `H${X(i)}V${Y(vestedAt(i))}`
  const v = vestedAt(m)
  return (
    <Figure title="Four-year vesting with a one-year cliff" note="The common pattern: nothing for 12 months, 25% on the anniversary, then 1/48 each month. Your grant letter decides your actual schedule.">
      <div ref={ref}><svg viewBox={`0 0 ${phone ? 344 : 700} 232`} role="img" aria-label="Vested share stays at zero until month 12, jumps to 25 percent, then climbs monthly to 100 percent at month 48." className="block w-full">
        {[0, 25, 50, 75, 100].map((p) => <g key={p}><path d={`M44 ${Y(p)}H${X(48)}`} stroke="var(--line)" /><text x="36" y={Y(p) + 4} textAnchor="end" fontSize={phone ? 12.5 : 11} fill="var(--soft)">{p}%</text></g>)}
        {[0, 12, 24, 36, 48].map((x) => <text key={x} x={X(x)} y="222" textAnchor="middle" fontSize={phone ? 12.5 : 11} fill="var(--soft)">{x ? (phone ? `M${x}` : `Month ${x}`) : 'Join'}</text>)}
        <path d={`${d}V${Y(0)}Z`} fill="var(--brand-wash)" /><path d={d} fill="none" stroke="var(--brand)" strokeWidth="2.2" />
        <text x={X(6)} y={Y(0) - 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink)">{phone ? '0%' : 'Leave here: 0%'}</text>
        <path d={`M${X(m)} 20V${Y(0)}`} stroke="var(--amber)" strokeWidth="2" /><circle cx={X(m)} cy={Y(v)} r="6" fill="var(--amber)" stroke="var(--panel)" strokeWidth="2" />
      </svg></div>
      <div className="mt-3 grid items-end gap-4 sm:grid-cols-[1fr_11rem_auto]">
        <label className="text-sm font-medium">Month you leave: {m}<input type="range" min={0} max={48} value={m} onChange={(e) => setM(+e.target.value)} className="mt-2 block h-11 w-full accent-(--amber)" /></label>
        <Field label="Options granted" value={grant} onChange={setGrant} />
        <p className="text-sm"><b className="block font-mono text-2xl">{Math.floor((grant * v) / 100).toLocaleString('en-IN')}</b>vested ({v.toFixed(1)}%)</p>
      </div>
    </Figure>
  )
}

const channels: [string, number, number, 'r' | 'l' | 't'][] = [
  ['SEO and content', 24, 30, 't'], ['Product-led free tier', 34, 44, 't'], ['Communities', 8, 13, 't'], ['Paid ads', 10, 58, 'r'], ['Partners and resellers', 50, 60, 't'],
  ['Outbound SDR + AE', 66, 74, 't'], ['Founder-led sales', 30, 84, 'r'], ['Enterprise field sales', 86, 94, 'l'],
]
export function ChannelMap() {
  const [ref, width] = useWidth<HTMLDivElement>()
  const phone = width < PHONE
  const X = (v: number) => (phone ? 28 + v * 3.1 : 56 + v * 6), Y = (v: number) => 20 + (100 - v) * 2.9
  return (
    <Figure title="Go-to-market channel map" note="A teaching map, not measured data. A channel works when the deal is big enough to pay for the effort, so healthy choices sit on or above the line.">
      <div ref={ref}><svg viewBox={`0 0 ${phone ? 344 : 700} 356`} role="img" aria-label="Channels plotted by human effort per customer and deal size. Communities, content and free tiers need small deals. Outbound and field sales need large ones." className="block w-full">
        <path d={`M${X(0)} ${Y(0)}L${X(100)} ${Y(90)}V${Y(0)}Z`} fill="var(--bad-wash)" /><path d={`M${X(0)} ${Y(0)}L${X(100)} ${Y(90)}`} stroke="var(--bad)" strokeWidth="1.5" strokeDasharray="5 5" />
        <text x={X(phone ? 70 : 80)} y={Y(14)} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--ink)">Costs more than it earns</text>
        <path d={`M${X(0)} ${Y(100)}V${Y(0)}H${X(100)}`} fill="none" stroke="var(--line-strong)" />
        <text x={X(50)} y="344" textAnchor="middle" fontSize="12" fill="var(--soft)">More human effort per customer →</text><text transform={`translate(${phone ? 16 : 34} ${Y(50)}) rotate(-90)`} textAnchor="middle" fontSize="12" fill="var(--soft)">Bigger deals →</text>
        {channels.map(([n, x, y, side], i) => phone ? <g key={n}><circle cx={X(x)} cy={Y(y)} r="11" fill="var(--brand)" stroke="var(--panel)" strokeWidth="2" /><text x={X(x)} y={Y(y) + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--on-brand)">{i + 1}</text></g> : <g key={n}><circle cx={X(x)} cy={Y(y)} r="6.5" fill="var(--brand)" stroke="var(--panel)" strokeWidth="2" /><text x={X(x) + { l: -13, r: 13, t: 0 }[side]} y={Y(y) + (side === 't' ? -13 : 4)} textAnchor={({ l: 'end', r: 'start', t: 'middle' } as const)[side]} fontSize="13" fontWeight="500" fill="var(--ink)">{n}</text></g>)}
      </svg>
      {phone && <ol className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1.5 text-sm min-[360px]:grid-cols-2">{channels.map(([n], i) => <li key={n} className="flex gap-2 leading-snug"><b className="font-mono text-brand-ink">{i + 1}</b>{n}</li>)}</ol>}</div>
    </Figure>
  )
}
