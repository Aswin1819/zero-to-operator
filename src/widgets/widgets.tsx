import { useState } from 'react'
import { Check } from 'lucide-react'
import { Figure, Funnel } from '@/diagrams/Flow'
import { unitEconomics, verdict } from '@/lib/economics'
import { set, useStore } from '@/lib/store'
import sprint from '@/content/sprint.json'
import { CopyButton, Field } from './fields'

const money = (n: number, c: string) => (Number.isFinite(n) ? c + Math.round(n).toLocaleString(c === '₹' ? 'en-IN' : 'en-US') : 'No limit')
const one = (n: number, u = '') => (Number.isFinite(n) ? n.toFixed(1) + u : 'Never')

const presets = {
  'Healthy SaaS': { cac: 18000, arpu: 2500, churn: 2, margin: 80 },
  'Leaky bucket': { cac: 18000, arpu: 2500, churn: 9, margin: 80 },
  'Discount trap': { cac: 6000, arpu: 1500, churn: 25, margin: 20 },
}
export function UnitEconomics() {
  const [cur, setCur] = useState('₹')
  const [v, setV] = useState(presets['Healthy SaaS'])
  const r = unitEconomics(v)
  const f = (k: keyof typeof v) => ({ value: v[k], onChange: (n: number) => setV({ ...v, [k]: n }) })
  const out = r && verdict(r)
  const tone = { good: 'border-brand bg-brand-wash', warn: 'border-amber bg-amber-wash', bad: 'border-bad bg-bad-wash' }
  return (
    <Figure title="Unit economics calculator" note="Formulas: LTV = ARPU × gross margin ÷ monthly churn. LTV:CAC = LTV ÷ CAC. Payback = CAC ÷ (ARPU × gross margin). It assumes constant churn, which young companies rarely have.">
      <div className="flex flex-wrap gap-2">
        {Object.entries(presets).map(([n, p]) => <button key={n} onClick={() => setV(p)} className="min-h-11 rounded-full border border-line px-4 text-sm hover:border-line-strong">{n}</button>)}
        <label className="ml-auto flex items-center gap-2 text-sm">Currency<select value={cur} onChange={(e) => setCur(e.target.value)} className="h-11 rounded-lg border border-line-strong bg-bg px-2 text-base"><option>₹</option><option>$</option></select></label>
      </div>
      <div className="mt-4 grid grid-cols-1 items-end gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
        <Field label="CAC" hint="Cost to win one customer" unit={cur} {...f('cac')} />
        <Field label="ARPU" hint="Revenue per customer, monthly" unit={cur} {...f('arpu')} />
        <Field label="Churn" hint="Customers lost each month" unit="%" step={0.5} {...f('churn')} />
        <Field label="Gross margin" hint="After direct costs" unit="%" {...f('margin')} />
      </div>
      <div aria-live="polite">
        {r && out ? <>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-5 lg:grid-cols-4">
            {[['LTV', money(r.ltv, cur)], ['LTV:CAC', Number.isFinite(r.ratio) ? `${r.ratio.toFixed(1)} : 1` : 'No limit'], ['Payback', one(r.payback, ' mo')], ['Average lifetime', one(r.life, ' mo').replace('Never', 'No limit')]].map(([k, x]) => (
              <div key={k}><dt className="text-sm text-soft">{k}</dt><dd className="font-mono text-xl font-semibold sm:text-2xl">{x}</dd></div>))}
          </dl>
          <p className={`mt-5 rounded-lg border-l-4 px-4 py-3 text-sm leading-relaxed ${tone[out.level]}`}><b>{{ good: 'Healthy.', warn: 'Watch out.', bad: 'Losing money.' }[out.level]}</b> {out.text}</p>
        </> : <p className="mt-5 text-sm text-bad">Enter a number in every box. Churn and gross margin must be between 0 and 100.</p>}
      </div>
    </Figure>
  )
}

export function FunnelPlanner() {
  const [v, setV] = useState({ sent: 100, reply: 5, call: 50, offer: 20 })
  const f = (k: keyof typeof v) => ({ value: v[k], onChange: (n: number) => setV({ ...v, [k]: n }) })
  const s = v.sent || 0, r = (s * (v.reply || 0)) / 100, c = (r * (v.call || 0)) / 100, o = (c * (v.offer || 0)) / 100
  return (
    <div className="space-y-4">
      <Funnel title="Outreach-to-interview funnel, with your numbers" note="The starting rates are planning assumptions, not benchmarks. Replace them with your own after 50 messages." stages={[
        { label: 'Messages sent', value: Math.max(s, 0.0001) }, { label: 'Replies', value: r }, { label: 'Interviews', value: c }, { label: 'Offers', value: o }]} />
      <div className="no-print grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Field label="Messages sent" {...f('sent')} /><Field label="Reply rate" unit="%" {...f('reply')} /><Field label="Reply to interview" unit="%" {...f('call')} /><Field label="Interview to offer" unit="%" {...f('offer')} />
      </div>
      <p className="text-sm font-medium" aria-live="polite">{o > 0 ? `At these rates, one offer takes about ${Math.ceil(s / o).toLocaleString('en-IN')} messages.` : 'Enter rates above zero to see how many messages one offer takes.'}</p>
    </div>
  )
}

export function Commission() {
  const [v, setV] = useState({ base: 360000, variable: 180000, quota: 3000000, sold: 2100000 })
  const f = (k: keyof typeof v) => ({ value: v[k], onChange: (n: number) => setV({ ...v, [k]: n }) })
  const rate = v.quota > 0 ? v.variable / v.quota : 0, att = v.quota > 0 ? v.sold / v.quota : 0, paid = rate * v.sold
  return (
    <Figure title="What will you actually take home?" note="Example figures, before tax, with a flat commission rate and no accelerators, caps or clawbacks. Check whether your plan has any of those.">
      <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-4"><Field label="Base, yearly" unit="₹" {...f('base')} /><Field label="Variable at target" unit="₹" {...f('variable')} /><Field label="Yearly quota" unit="₹" {...f('quota')} /><Field label="What you sell" unit="₹" {...f('sold')} /></div>
      {[v.base, v.variable, v.quota, v.sold].some(Number.isNaN) || !v.quota ? <p className="mt-5 text-sm text-bad">Enter a number in every box. Quota must be above zero.</p> :
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-5 lg:grid-cols-4" aria-live="polite">
          {[['OTE promised', money(v.base + v.variable, '₹')], ['Quota attained', `${Math.round(att * 100)}%`], ['Commission rate', `${(rate * 100).toFixed(1)}%`], ['Actual pay', money(v.base + paid, '₹')]].map(([k, x]) => <div key={k}><dt className="text-sm text-soft">{k}</dt><dd className="font-mono text-xl font-semibold">{x}</dd></div>)}
        </dl>}
    </Figure>
  )
}

export function Sprint() {
  const s = useStore()
  const days = sprint.flatMap((w) => w.days)
  const done = days.filter((_, i) => s.sprint[i + 1]).length
  let n = 0
  return (
    <section aria-label="30-day sales sprint" className="not-prose rounded-xl border border-line bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h3 className="font-display text-lg font-semibold">30-day sales sprint</h3>
        <span className="font-mono text-sm" aria-live="polite">{done} of 30 days</span>
        <div className="h-2 w-full overflow-hidden rounded-full bg-sunk"><div className="h-full rounded-full bg-amber transition-[width]" style={{ width: `${(done / 30) * 100}%` }} /></div>
      </div>
      {sprint.map((w) => (
        <div key={w.title} className="border-line not-first:border-t">
          <div className="px-4 pb-1 pt-4"><h4 className="font-semibold">{w.title}</h4><p className="text-sm text-soft">{w.goal}</p></div>
          <ol className="pb-3">
            {w.days.map((d) => {
              const id = String(++n), on = !!s.sprint[id]
              return (
                <li key={id}><label className="flex cursor-pointer flex-wrap items-start gap-x-3 px-4 py-2.5 hover:bg-sunk">
                  <input type="checkbox" checked={on} onChange={() => set((x) => ({ sprint: { ...x.sprint, [id]: !on } }))} className="peer sr-only" />
                  <span aria-hidden className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${on ? 'border-brand bg-brand text-on-brand' : 'border-line-strong'}`}>{on && <Check size={14} strokeWidth={3} />}</span>
                  <span className="w-12 shrink-0 font-mono text-xs leading-6 text-soft">Day {id}</span>
                  <span className={`flex-1 text-[0.95rem] leading-6 max-sm:order-last max-sm:basis-full max-sm:pl-8 ${on ? 'text-soft line-through decoration-line-strong' : ''}`}>{d.task}</span>
                  <span className="shrink-0 font-mono text-xs leading-6 text-amber-ink max-sm:ml-auto">{d.min}m</span>
                </label></li>)
            })}
          </ol>
        </div>
      ))}
    </section>
  )
}

const parts = [
  ['who', 'Who is it for?', 'clinic managers in Kochi with 3 to 10 doctors'],
  ['pain', 'What keeps going wrong for them?', 'patients miss appointments and nobody has time to call them all'],
  ['cost', 'What does that cost them?', 'about 15 empty slots a week'],
  ['what', 'What do you do about it?', 'send WhatsApp reminders and fill cancelled slots from a waiting list'],
  ['proof', 'What true evidence do you have?', 'In a two-week trial with one clinic, missed slots fell from 14 to 8'],
  ['ask', 'What small next step do you want?', 'a 15-minute call on Thursday to look at your missed slots from last month'],
] as const
export function PitchBuilder() {
  const { pitch } = useStore()
  const g = (k: string) => pitch[k]?.trim() || `[${k}]`
  const end = (t: string) => t.replace(/[.?!]+$/, '')
  const versions = [
    ['One line', `I help ${end(g('who'))} who find that ${end(g('pain'))}. We ${end(g('what'))}.`],
    ['30 seconds, spoken', `I work with ${end(g('who'))}. What I keep hearing is that ${end(g('pain'))}, and it costs them ${end(g('cost'))}. We ${end(g('what'))}. ${end(g('proof'))}. I don't know yet if you have the same problem. Would you be open to ${end(g('ask'))}?`],
    ['Cold email', `Subject: ${end(g('cost'))}\n\nHi [name],\n\nI've been talking to ${end(g('who'))}, and the same thing comes up: ${end(g('pain'))}. It usually costs ${end(g('cost'))}.\n\nWe ${end(g('what'))}. ${end(g('proof'))}.\n\nWould you be open to ${end(g('ask'))}?\n\n[your name]\nIf this isn't relevant, tell me and I won't write again.`],
  ]
  return (
    <div className="not-prose grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        {parts.map(([k, q, eg]) => (
          <label key={k} className="block font-medium">{q}<span className="block text-sm font-normal text-soft">Example: {eg}</span>
            <textarea rows={2} value={pitch[k] ?? ''} onChange={(e) => set((s) => ({ pitch: { ...s.pitch, [k]: e.target.value } }))} className="mt-2 block w-full rounded-lg border border-line-strong bg-panel px-3 py-2 font-normal" /></label>))}
      </div>
      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        {versions.map(([t, body]) => (
          <section key={t} className="avoid-break rounded-xl border border-line bg-panel">
            <div className="flex items-center justify-between border-b border-line py-1.5 pl-4 pr-2"><h2 className="font-display font-semibold">{t}</h2><CopyButton text={body} /></div>
            <p className="whitespace-pre-wrap break-words px-4 py-3 text-[0.95rem] leading-relaxed">{body}</p>
          </section>))}
        <p className="text-sm text-soft">Answers save in this browser. Only write proof you can show. If you have none yet, say so: “We're testing this with our first few clinics.”</p>
      </div>
    </div>
  )
}
