import { monthIndex, monthName, monthTotals } from './entries.ts'
import type { Entry } from './entries.ts'
import type { HomePageMonth } from '#/pages/HomePage.tsx'

export type Month = {
  index: number
  name: string
  year: number
  incomes: number
  expenses: number
  available: number
  /** Percent of income spent; null when there is no income. */
  spent: number | null
  /** What the entry being drafted changes in this month (signed cents per type), and the month before it. */
  preview?: { income: number; expense: number; wasAvailable: number }
}

export function makeMonth(index: number, incomes: number, expenses: number): Month {
  return {
    index,
    name: monthName(index),
    year: Math.floor(index / 12),
    incomes,
    expenses,
    available: incomes - expenses,
    spent: incomes > 0 ? Math.round((expenses / incomes) * 100) : null,
  }
}

/** Months of the window from `entries`; with `next` (the entries as they would be after the draft), each month carries the change. */
export function buildMonths(
  entries: Entry[],
  next: Entry[] | null,
  start: number,
  length: number,
): Month[] {
  const before = monthTotals(entries, start, length)
  const after = next ? monthTotals(next, start, length) : before
  return before.map((b, i) => {
    const base = makeMonth(start + i, b.income, b.expense)
    const a = after[i]
    if (a.income === b.income && a.expense === b.expense) return base
    return {
      ...makeMonth(start + i, a.income, a.expense),
      preview: {
        income: a.income - b.income,
        expense: a.expense - b.expense,
        wasAvailable: base.available,
      },
    }
  })
}

export type ShortNote = { name: string; cents: number; wasShort: boolean }

/** Months the draft changes that end up short, for the form summary. API months are in reais. */
export const shortNotesOf = (months: HomePageMonth[]): ShortNote[] =>
  months
    .filter((m) => m.preview && m.available < 0)
    .map((m) => ({
      name: monthName(monthIndex(m.date)),
      cents: Math.round(-m.available * 100),
      wasShort: m.preview!.wasAvailable < 0,
    }))
