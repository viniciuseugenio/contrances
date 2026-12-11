import type { ReactNode } from 'react'
import { formatDecimal, monthIndex } from '@/lib/entries.ts'
import type { EntryType } from '@/lib/entries.ts'
import { makeMonth } from '@/lib/months.ts'
import { Figures } from './Figures.tsx'
import { SpentBar } from './SpentBar.tsx'
import { PreviewNote } from './PreviewNote.tsx'
import { PlusIcon } from '@/components/ui/icons.tsx'
import { primaryButton, secondaryButton } from '@/components/ui/styles.ts'
import { getMonthName, type MonthTotals } from '#/pages/HomePage.tsx'

/** The big month panel: available, figures, bar and the two add buttons (a fixed bottom bar on phones). */
export function MonthPanel({
  month,
  current,
  onAdd,
  showActions,
  children,
}: {
  month: [string, MonthTotals]
  current: boolean
  onAdd: (type: EntryType) => void
  showActions: boolean
  children?: ReactNode
}) {
  const [date, values] = month
  const monthName = getMonthName(date)
  const year = date.split('-')[0]

  // The API sends reais as decimals; convert to integer cents before summing.
  const toCents = (reais: number) => Math.round(reais * 100)
  const income = values.incomes.reduce((acc, val) => acc + toCents(val), 0)
  const expense = values.expenses.reduce((acc, val) => acc + toCents(val), 0)

  const short = expense > income
  const available = income - expense
  const summary = makeMonth(monthIndex(date), income, expense)

  return (
    <section
      aria-labelledby="month-title"
      className="grid gap-6 rounded border-2 border-mid bg-surface p-6 @xl:grid-cols-2 @xl:p-8 @5xl:grid-cols-[1.1fr_1fr_auto] @5xl:items-center @5xl:gap-12"
    >
      <div>
        <div className="flex items-center gap-3">
          <h1
            id="month-title"
            className="text-2xl font-semibold tracking-tight"
          >
            {monthName} {year}
          </h1>
          {current && (
            <span className="rounded-[3px] bg-mid px-2 py-0.5 text-xs font-semibold text-page">
              This month
            </span>
          )}
        </div>
        <p className={`mt-4 leading-none ${short ? 'text-short' : ''}`}>
          <span className="text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">
            <span className="mr-1.5 align-[0.45em] text-2xl font-medium tracking-normal sm:text-3xl">
              R$
            </span>
            {formatDecimal(Math.abs(available))}
          </span>
          <span
            className={`mt-2 block text-base font-medium @5xl:mt-0 @5xl:ml-3 @5xl:inline ${short ? '' : 'text-mid'}`}
          >
            {short ? 'short this month' : 'available'}
          </span>
        </p>
      </div>

      <div>
        <Figures month={summary} />
        <SpentBar month={summary} long />
        <PreviewNote month={summary} className="mt-4" />
        {children}
      </div>

      {/* Hidden while the entry panel is open: it already holds the type switch. */}
      <div
        className={`${showActions ? 'flex' : 'hidden'} fixed inset-x-0 bottom-0 z-10 gap-3 border-t-2 border-line bg-page p-4 sm:static sm:col-span-full sm:border-0 sm:bg-transparent sm:p-0 @5xl:col-span-1 @5xl:min-w-52 @5xl:flex-col`}
      >
        <button
          type="button"
          onClick={() => onAdd('expense')}
          className={`flex h-12 flex-1 items-center gap-2 ${primaryButton} sm:flex-none @5xl:w-full`}
        >
          <PlusIcon />
          <span className="sr-only">Add </span>
          Expense
        </button>
        <button
          type="button"
          onClick={() => onAdd('income')}
          className={`flex h-12 flex-1 items-center gap-2 ${secondaryButton} sm:flex-none @5xl:w-full`}
        >
          <PlusIcon />
          <span className="sr-only">Add </span>
          Income
        </button>
      </div>
    </section>
  )
}
