import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  amountsByMonth,
  isoMonth,
  monthIndex,
  splitInstallments,
  validate,
} from './entries.ts'
import type { Entry } from './entries.ts'

const start = monthIndex('2026-11')
const base: Entry = {
  type: 'expense',
  amountCents: 389900,
  description: 'Notebook',
  category: 'Shopping',
  date: '2026-11-30',
  repeat: { kind: 'once' },
}

test('installments: leftover cents land on the first one and the sum is exact', () => {
  assert.deepEqual(splitInstallments(100000, 3), [33334, 33333, 33333])
  assert.equal(
    splitInstallments(389999, 7).reduce((a, b) => a + b, 0),
    389999,
  )
})

test('installments spread from the date month and clip to the window', () => {
  const r = amountsByMonth(
    { ...base, repeat: { kind: 'installments', count: 10 } },
    start,
    6,
  )
  assert.deepEqual(r, [38990, 38990, 38990, 38990, 38990, 38990])
  const late = amountsByMonth(
    { ...base, date: '2027-03-01', repeat: { kind: 'installments', count: 3 } },
    start,
    6,
  )
  assert.deepEqual(late, [0, 0, 0, 0, 389900 - 2 * 129966, 129966])
})

test('once, monthly with until, every N months', () => {
  assert.deepEqual(amountsByMonth(base, start, 6), [389900, 0, 0, 0, 0, 0])
  assert.deepEqual(
    amountsByMonth(
      { ...base, repeat: { kind: 'monthly', until: '2027-01' } },
      start,
      6,
    ),
    [389900, 389900, 389900, 0, 0, 0],
  )
  assert.deepEqual(
    amountsByMonth({ ...base, repeat: { kind: 'every', months: 2 } }, start, 6),
    [389900, 0, 389900, 0, 389900, 0],
  )
  assert.deepEqual(
    amountsByMonth(
      { ...base, date: '2026-09-10', repeat: { kind: 'every', months: 3 } },
      start,
      6,
    ),
    [0, 389900, 0, 0, 389900, 0],
  )
})

test('validation', () => {
  assert.deepEqual(validate(base), {})
  const bad = validate({
    ...base,
    amountCents: 0,
    description: ' ',
    repeat: { kind: 'installments', count: 1 },
  })
  assert.deepEqual(Object.keys(bad).sort(), ['amount', 'count', 'description'])
  assert.ok(
    validate({ ...base, repeat: { kind: 'monthly', until: '2026-10' } }).until,
  )
  assert.ok(validate({ ...base, repeat: { kind: 'every', months: 13 } }).months)
  // A partial or free-typed month (e.g. from a browser without a month picker) is an error, not a crash.
  for (const until of ['2', '01/2027', '2027-13'])
    assert.ok(validate({ ...base, repeat: { kind: 'monthly', until } }).until)
})

test('isoMonth is the inverse of monthIndex', () => {
  assert.equal(isoMonth(monthIndex('2027-01')), '2027-01')
  assert.equal(isoMonth(monthIndex('2026-12-31')), '2026-12')
})
