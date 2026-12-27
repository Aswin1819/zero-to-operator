export interface Inputs { cac: number; arpu: number; churn: number; margin: number }
/** Simple steady-state SaaS maths. churn and margin are percentages; arpu is monthly. */
export function unitEconomics({ cac, arpu, churn, margin }: Inputs) {
  if (![cac, arpu, churn, margin].every((n) => Number.isFinite(n) && n >= 0) || margin > 100 || churn > 100) return null
  const contribution = arpu * (margin / 100)
  const life = churn > 0 ? 100 / churn : Infinity
  const ltv = contribution === 0 ? 0 : contribution * life
  return { contribution, life, ltv, ratio: cac > 0 ? ltv / cac : Infinity, payback: contribution > 0 ? cac / contribution : Infinity }
}
export type Verdict = 'bad' | 'warn' | 'good'
export function verdict(r: NonNullable<ReturnType<typeof unitEconomics>>): { level: Verdict; text: string } {
  if (r.payback > r.life) return { level: 'bad', text: 'The average customer leaves before repaying what it cost to win them. More sales means more losses.' }
  if (r.ratio < 3) return { level: 'warn', text: 'Each customer earns more than they cost, but the margin is thin. Overheads may eat it. Look at churn first.' }
  if (r.payback > 12) return { level: 'warn', text: 'Lifetime value looks fine, but cash comes back slowly. Growing fast will need outside money or annual prepayment.' }
  return { level: 'good', text: 'Healthy against the common guidelines. Now check that the churn figure rests on real history, not three months of data.' }
}
