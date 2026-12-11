/** Entry model and projection: how one expense or income spreads across months. Amounts are integer cents. */

export type EntryType = 'expense' | 'income'

export type Repeat =
  | { kind: 'once' }
  | { kind: 'installments'; count: number }
  | { kind: 'monthly'; until?: string }
  | { kind: 'every'; months: number; until?: string }

export type Entry = {
  type: EntryType
  amountCents: number
  description: string
  category: string
  /** ISO date (YYYY-MM-DD); for installments, the first installment's month. */
  date: string
  repeat: Repeat
}

export const CATEGORIES: Record<EntryType, string[]> = {
  expense: [
    'Housing',
    'Food',
    'Transport',
    'Health',
    'Leisure',
    'Education',
    'Shopping',
    'Bills',
    'Other',
  ],
  income: ['Salary', 'Freelance', 'Other'],
}

/** Month index (year * 12 + month) from "YYYY-MM" or "YYYY-MM-DD". */
export const monthIndex = (iso: string) => {
  const [y, m] = iso.split('-').map(Number)
  return y * 12 + (m - 1)
}

export const monthIndexOf = (d: Date) => d.getFullYear() * 12 + d.getMonth()

/** "YYYY-MM" for a month index; inverse of monthIndex. */
export const isoMonth = (index: number) =>
  `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`

const ISO_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/

/** Splits a total into n installments; leftover cents go to the first one. */
export function splitInstallments(totalCents: number, count: number): number[] {
  const base = Math.floor(totalCents / count)
  return Array.from({ length: count }, (_, i) =>
    i === 0 ? totalCents - base * (count - 1) : base,
  )
}

/** Cents the entry adds to each month of the window [start, start + length). */
export function amountsByMonth(
  entry: Entry,
  start: number,
  length: number,
): number[] {
  const out = new Array<number>(length).fill(0)
  const first = monthIndex(entry.date)
  const add = (month: number, cents: number) => {
    const i = month - start
    if (i >= 0 && i < length) out[i] += cents
  }
  const r = entry.repeat
  if (r.kind === 'once') add(first, entry.amountCents)
  if (r.kind === 'installments')
    splitInstallments(entry.amountCents, r.count).forEach((c, i) =>
      add(first + i, c),
    )
  if (r.kind === 'monthly' || r.kind === 'every') {
    const step = r.kind === 'monthly' ? 1 : r.months
    const last = r.until ? monthIndex(r.until) : start + length - 1
    for (let m = first; m <= Math.min(last, start + length - 1); m += step)
      add(m, entry.amountCents)
  }
  return out
}

export type Errors = Partial<
  Record<'amount' | 'description' | 'count' | 'months' | 'until', string>
>

export function validate(e: Entry): Errors {
  const errors: Errors = {}
  if (!(e.amountCents > 0)) errors.amount = 'Enter an amount above R$ 0,00'
  if (!e.description.trim()) errors.description = 'Add a short description'
  const r = e.repeat
  if (
    r.kind === 'installments' &&
    !(Number.isInteger(r.count) && r.count >= 2 && r.count <= 48)
  )
    errors.count = 'Installments must be between 2 and 48'
  if (
    r.kind === 'every' &&
    !(Number.isInteger(r.months) && r.months >= 2 && r.months <= 12)
  )
    errors.months = 'Repeat every 2 to 12 months'
  if ((r.kind === 'monthly' || r.kind === 'every') && r.until) {
    if (!ISO_MONTH.test(r.until))
      errors.until = 'Pick an end month from the list'
    else if (monthIndex(r.until) < monthIndex(e.date))
      errors.until = 'End month must be on or after the start date'
  }
  return errors
}

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})
const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const longMonth = new Intl.DateTimeFormat('en', { month: 'long' })
const shortMonth = new Intl.DateTimeFormat('en', {
  month: 'short',
  year: 'numeric',
})

export const formatBRL = (cents: number) => brl.format(cents / 100)
export const formatDecimal = (cents: number) => decimal.format(cents / 100)
export const dateOfMonth = (index: number) =>
  new Date(Math.floor(index / 12), index % 12, 1)
export const monthName = (index: number) => longMonth.format(dateOfMonth(index))
export const monthShort = (index: number) =>
  shortMonth.format(dateOfMonth(index))

export const isIsoMonth = (s: string) => ISO_MONTH.test(s)

export type StoredEntry = Entry & { id: string }

/** One entry's share of a given month, as the month detail lists it. */
export type Occurrence = {
  entry: StoredEntry
  cents: number
  date: string
  label: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Every entry that lands in `month`, with its amount there, its date (day clamped to the month) and a series label. */
export function occurrencesIn(
  entries: StoredEntry[],
  month: number,
): Occurrence[] {
  const lastDay = new Date(
    Math.floor(month / 12),
    (month % 12) + 1,
    0,
  ).getDate()
  return entries
    .flatMap((entry) => {
      const cents = amountsByMonth(entry, month, 1)[0]
      if (!cents) return []
      const day = Math.min(Number(entry.date.slice(8, 10)) || 1, lastDay)
      const r = entry.repeat
      const label =
        r.kind === 'installments'
          ? `Installment ${month - monthIndex(entry.date) + 1}/${r.count}`
          : r.kind === 'monthly'
            ? 'Monthly'
            : r.kind === 'every'
              ? `Every ${r.months} months`
              : entry.category
      return [{ entry, cents, date: `${isoMonth(month)}-${pad(day)}`, label }]
    })
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        a.entry.description.localeCompare(b.entry.description),
    )
}

/** Income and expense totals (cents) for each month of the window. */
export function monthTotals(entries: Entry[], start: number, length: number) {
  const totals = Array.from({ length }, () => ({ income: 0, expense: 0 }))
  for (const e of entries)
    amountsByMonth(e, start, length).forEach((c, i) => (totals[i][e.type] += c))
  return totals
}

/** Whether an entry spans more than one month (so edit/delete must ask which part). */
export const isSeries = (e: Entry) => e.repeat.kind !== 'once'

/** "10 installments, Sep 2026 to Jun 2027" / "Monthly from Nov 2026, no end". */
export function seriesSpan(e: Entry) {
  const first = monthIndex(e.date)
  const r = e.repeat
  if (r.kind === 'installments')
    return `${r.count} installments, ${monthShort(first)} to ${monthShort(first + r.count - 1)}`
  if (r.kind === 'once') return monthShort(first)
  const step = r.kind === 'monthly' ? 'Monthly' : `Every ${r.months} months`
  return `${step} from ${monthShort(first)}${r.until ? ` to ${monthShort(monthIndex(r.until))}` : ', no end'}`
}

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
/** "10 Jan 2027" from "2027-01-10". */
export const formatDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return dayFormat.format(new Date(y, m - 1, d))
}
