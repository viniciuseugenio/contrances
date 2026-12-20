import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  amountsByMonth,
  isoMonth,
  monthIndex,
  splitInstallments,
} from './entries.ts'
import type { Entry } from './entries.ts'

const start = monthIndex('2026-11')
const base: Entry = {
  type: 'expense',
  amount: 389900,
  description: 'Notebook',
  category: 'Shopping',
  date: '2026-11-30',
  repeat: 'one_off',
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
    { ...base, repeat: 'installments', installments: '10' },
    start,
    6,
  )
  assert.deepEqual(r, [38990, 38990, 38990, 38990, 38990, 38990])
  const late = amountsByMonth(
    { ...base, date: '2027-03-01', repeat: 'installments', installments: '3' },
    start,
    6,
  )
  assert.deepEqual(late, [0, 0, 0, 0, 389900 - 2 * 129966, 129966])
})

test('once, monthly with until, every N months', () => {
  assert.deepEqual(amountsByMonth(base, start, 6), [389900, 0, 0, 0, 0, 0])
  assert.deepEqual(
    amountsByMonth(
      { ...base, repeat: 'monthly', until: '2027-01' },
      start,
      6,
    ),
    [389900, 389900, 389900, 0, 0, 0],
  )
  assert.deepEqual(
    amountsByMonth({ ...base, repeat: 'every_n_months', intervalMonths: '2' }, start, 6),
    [389900, 0, 389900, 0, 389900, 0],
  )
  assert.deepEqual(
    amountsByMonth(
      { ...base, date: '2026-09-10', repeat: 'every_n_months', intervalMonths: '3' },
      start,
      6,
    ),
    [0, 389900, 0, 0, 389900, 0],
  )
})

test('isoMonth is the inverse of monthIndex', () => {
  assert.equal(isoMonth(monthIndex('2027-01')), '2027-01')
  assert.equal(isoMonth(monthIndex('2026-12-31')), '2026-12')
})
