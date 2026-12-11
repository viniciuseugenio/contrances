import { test } from 'node:test'
import assert from 'node:assert/strict'
import { monthIndex, monthTotals, occurrencesIn } from './entries.ts'
import { sampleEntries } from './sampleEntries.ts'

const start = monthIndex('2026-11')
const entries = sampleEntries(start)

test('sample entries add up to the original sample totals', () => {
  assert.deepEqual(monthTotals(entries, start, 6), [
    { income: 960000, expense: 784235 },
    { income: 1240000, expense: 891510 },
    { income: 840000, expense: 921040 },
    { income: 840000, expense: 760522 },
    { income: 840000, expense: 718890 },
    { income: 840000, expense: 640275 },
  ])
})

test('occurrences: series labels, clamped day, date order', () => {
  const jan = occurrencesIn(entries, start + 2)
  const notebook = jan.find((o) => o.entry.description === 'Notebook')
  assert.equal(notebook?.label, 'Installment 5/10')
  assert.equal(
    jan.find((o) => o.entry.description === 'IPVA (car tax)')?.label,
    'Installment 1/3',
  )
  assert.deepEqual(
    jan.map((o) => o.date),
    [...jan.map((o) => o.date)].sort(),
  )
  // A day-31 entry lands on the last day of a shorter month.
  const e = { ...entries[0], date: '2026-01-31' }
  assert.equal(occurrencesIn([e], monthIndex('2027-02'))[0].date, '2027-02-28')
})
