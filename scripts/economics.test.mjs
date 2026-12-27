import test from 'node:test'
import assert from 'node:assert/strict'
import { unitEconomics as u, verdict } from '../src/lib/economics.ts'
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`)
test('healthy preset', () => { const r = u({ cac: 18000, arpu: 2500, churn: 2, margin: 80 }); near(r.ltv, 100000); near(r.payback, 9); near(r.life, 50); assert.equal(verdict(r).level, 'good') })
test('lesson quiz example', () => near(u({ cac: 1, arpu: 1000, churn: 5, margin: 50 }).ltv, 10000))
test('leaky bucket warns', () => { const r = u({ cac: 18000, arpu: 2500, churn: 9, margin: 80 }); near(r.ltv, 200000 / 9); assert.equal(verdict(r).level, 'warn') })
test('discount trap loses money', () => assert.equal(verdict(u({ cac: 6000, arpu: 1500, churn: 25, margin: 20 })).level, 'bad'))
test('zero churn is unlimited, not a crash', () => assert.equal(u({ cac: 100, arpu: 10, churn: 0, margin: 50 }).ltv, Infinity))
test('zero margin never pays back', () => { const r = u({ cac: 100, arpu: 10, churn: 0, margin: 0 }); assert.equal(r.ltv, 0); assert.equal(r.payback, Infinity) })
test('blank or impossible input is rejected', () => { assert.equal(u({ cac: NaN, arpu: 1, churn: 1, margin: 1 }), null); assert.equal(u({ cac: 1, arpu: 1, churn: 1, margin: 120 }), null) })
