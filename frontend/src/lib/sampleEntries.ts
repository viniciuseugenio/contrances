import { isoMonth } from './entries.ts'
import type { StoredEntry } from './entries.ts'

/**
 * shortcut: synthetic entries relative to the current month, built to add up exactly to the
 * sample totals the home page showed before entries existed; replace with stored entries once persistence exists.
 */
export function sampleEntries(start: number): StoredEntry[] {
  const d = (offset: number, day: number) =>
    `${isoMonth(start + offset)}-${String(day).padStart(2, '0')}`
  const monthly = { kind: 'monthly' } as const
  const once = { kind: 'once' } as const
  const rows: Omit<StoredEntry, 'id'>[] = [
    {
      type: 'income',
      description: 'Salary',
      category: 'Salary',
      amountCents: 840000,
      date: d(-12, 5),
      repeat: monthly,
    },
    {
      type: 'income',
      description: 'Website project',
      category: 'Freelance',
      amountCents: 120000,
      date: d(0, 18),
      repeat: once,
    },
    {
      type: 'income',
      description: '13th salary',
      category: 'Salary',
      amountCents: 400000,
      date: d(1, 20),
      repeat: once,
    },

    {
      type: 'expense',
      description: 'Rent',
      category: 'Housing',
      amountCents: 210000,
      date: d(-12, 5),
      repeat: monthly,
    },
    {
      type: 'expense',
      description: 'Condo fee',
      category: 'Housing',
      amountCents: 68000,
      date: d(-12, 10),
      repeat: monthly,
    },
    {
      type: 'expense',
      description: 'Groceries',
      category: 'Food',
      amountCents: 150000,
      date: d(-12, 15),
      repeat: monthly,
    },
    {
      type: 'expense',
      description: 'Energy and water',
      category: 'Bills',
      amountCents: 32000,
      date: d(-12, 12),
      repeat: monthly,
    },
    {
      type: 'expense',
      description: 'Internet',
      category: 'Bills',
      amountCents: 11990,
      date: d(-12, 12),
      repeat: monthly,
    },
    {
      type: 'expense',
      description: 'Phone plan',
      category: 'Bills',
      amountCents: 5990,
      date: d(-12, 8),
      repeat: monthly,
    },
    {
      type: 'expense',
      description: 'Gym',
      category: 'Health',
      amountCents: 12990,
      date: d(-12, 1),
      repeat: monthly,
    },
    {
      type: 'expense',
      description: 'Notebook',
      category: 'Shopping',
      amountCents: 389900,
      date: d(-2, 3),
      repeat: { kind: 'installments', count: 10 },
    },
    {
      type: 'expense',
      description: 'Car insurance',
      category: 'Transport',
      amountCents: 180000,
      date: d(1, 22),
      repeat: { kind: 'every', months: 6 },
    },
    {
      type: 'expense',
      description: 'IPVA (car tax)',
      category: 'Transport',
      amountCents: 360000,
      date: d(2, 20),
      repeat: { kind: 'installments', count: 3 },
    },

    {
      type: 'expense',
      description: 'TV (Black Friday)',
      category: 'Shopping',
      amountCents: 199990,
      date: d(0, 28),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Restaurants',
      category: 'Leisure',
      amountCents: 54285,
      date: d(0, 24),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Christmas gifts',
      category: 'Shopping',
      amountCents: 145000,
      date: d(1, 18),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Restaurants',
      category: 'Leisure',
      amountCents: 36550,
      date: d(1, 27),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'School supplies',
      category: 'Education',
      amountCents: 89080,
      date: d(2, 14),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Beach house rental',
      category: 'Leisure',
      amountCents: 182000,
      date: d(2, 6),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Carnival trip',
      category: 'Leisure',
      amountCents: 85000,
      date: d(3, 12),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Pharmacy',
      category: 'Health',
      amountCents: 25562,
      date: d(3, 19),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Dentist',
      category: 'Health',
      amountCents: 48000,
      date: d(4, 9),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Pharmacy',
      category: 'Health',
      amountCents: 20930,
      date: d(4, 23),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Car service',
      category: 'Transport',
      amountCents: 78000,
      date: d(5, 16),
      repeat: once,
    },
    {
      type: 'expense',
      description: 'Restaurants',
      category: 'Leisure',
      amountCents: 32315,
      date: d(5, 25),
      repeat: once,
    },
  ]
  return rows.map((r, i) => ({ ...r, id: String(i + 1) }))
}
