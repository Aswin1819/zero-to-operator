import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

export function Field({ label, value, onChange, unit, hint, step = 1 }: { label: string; value: number; onChange: (n: number) => void; unit?: string; hint?: string; step?: number }) {
  return (
    <label className="block text-sm font-medium">
      {label}{hint && <span className="block text-xs font-normal text-soft">{hint}</span>}
      <span className="mt-1.5 flex h-11 items-center rounded-lg border border-line-strong bg-bg focus-within:outline-2 focus-within:outline-brand">
        <input type="number" inputMode="decimal" min={0} step={step} value={Number.isNaN(value) ? '' : value} onChange={(e) => onChange(e.target.value === '' ? NaN : Math.max(0, +e.target.value))}
          className="h-full w-full min-w-0 bg-transparent px-3 font-mono text-base outline-none" />
        {unit && <span className="pr-3 text-soft">{unit}</span>}
      </span>
    </label>
  )
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('ok') } catch { setState('fail') }
    setTimeout(() => setState('idle'), 1800)
  }
  return (
    <button onClick={copy} className="no-print flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-sm font-medium hover:border-line-strong">
      {state === 'ok' ? <Check size={15} className="text-brand-ink" aria-hidden /> : <Copy size={15} aria-hidden />}
      <span aria-live="polite">{state === 'ok' ? 'Copied' : state === 'fail' ? 'Select and copy manually' : label}</span>
    </button>
  )
}
