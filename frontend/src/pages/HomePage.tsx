import { financesQueries } from '#/features/transactions/queries'
import { customFetch } from '#/lib/api'
import { EntryPanel } from '@/components/EntryPanel.tsx'
import { HomeSkeleton } from '@/components/HomeSkeleton.tsx'
import { MonthCard } from '@/components/MonthCard.tsx'
import { MonthPanel } from '@/components/MonthPanel.tsx'
import { SiteHeader } from '@/components/SiteHeader.tsx'
import { Toast } from '@/components/ui/Toast.tsx'
import { ChevronIcon } from '@/components/ui/icons.tsx'
import { useIsDesktop } from '@/hooks/useIsDesktop.ts'
import { useNotice } from '@/hooks/useNotice.ts'
import type { Entry, EntryType } from '@/lib/entries.ts'
import { amountsByMonth, monthIndex, monthIndexOf } from '@/lib/entries.ts'
import { shortNotesOf } from '@/lib/months.ts'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'

export type HomePageMonth = {
  date: string
  incomes: number
  expenses: number
  available: number
  /** Set while drafting: what the draft adds here (cents) and what the month showed before (cents). */
  preview?: { income: number; expense: number; wasAvailable: number }
}
type HomePageData = HomePageMonth[]

/** API months (reais) with the draft's share added to each month it lands in. */
function withDraft(months: HomePageMonth[], draft: Entry | null) {
  if (!draft) return months
  return months.map((m) => {
    const cents = amountsByMonth(draft, monthIndex(m.date), 1)[0]
    if (!cents) return m
    const income = draft.type === 'income' ? cents : 0
    const expense = draft.type === 'expense' ? cents : 0
    const incomes = m.incomes + income / 100
    const expenses = m.expenses + expense / 100
    return {
      ...m,
      incomes,
      expenses,
      available: incomes - expenses,
      preview: { income, expense, wasAvailable: Math.round(m.available * 100) },
    }
  })
}

export function getMonthName(date: string) {
  const [year, month] = date.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'long' })
}

export function HomePage() {
  const { data: months, isPending } = useQuery<HomePageData>({
    queryKey: financesQueries.homePage(),
    queryFn: async () => await customFetch('months/home-page/'),
  })

  const start = monthIndexOf(new Date())
  const [open, setOpen] = useState<EntryType | null>(null)
  const [draft, setDraft] = useState<Entry | null>(null)
  const [notice, setNotice] = useNotice()
  const trigger = useRef<HTMLElement | null>(null)
  const desktop = useIsDesktop()

  // useEffect(() => {
  //   if (!desktop || firstNewShort === undefined) return
  //   const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  //   document.getElementById(`month-${firstNewShort}`)?.scrollIntoView({
  //     block: 'nearest',
  //     behavior: reduce ? 'auto' : 'smooth',
  //   })
  // }, [firstNewShort, desktop])

  const openPanel = (type: EntryType) => {
    if (!open) trigger.current = document.activeElement as HTMLElement | null
    setOpen(type)
  }
  const closePanel = () => {
    setOpen(null)
    setDraft(null)
    trigger.current?.focus()
  }

  if (!months || isPending) {
    return (
      <div className="min-h-screen pb-24 sm:pb-12">
        <SiteHeader />
        <main className="@container mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 sm:pt-8 lg:px-12">
          <HomeSkeleton />
        </main>
      </div>
    )
  }

  const shown = withDraft(months, draft)
  const [current, ...coming] = shown
  // Keep the first month the draft newly pushes short in view.
  // const firstNewShort = months.find(
  //   (m) => m.preview && m.available < 0 && m.preview.wasAvailable >= 0,
  // )?.index

  return (
    <div className="min-h-screen lg:flex">
      <div inert={!!open && !desktop} className="min-w-0 flex-1 pb-24 sm:pb-12">
        <SiteHeader />

        <main className="@container mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 sm:pt-8 lg:px-12">
          <MonthPanel
            month={current}
            current
            onAdd={openPanel}
            showActions={!open}
          >
            <Link
              to="/month/$month"
              params={{ month: current.date }}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-mid"
            >
              {getMonthName(current.date)}&rsquo;s entries
              <ChevronIcon />
            </Link>
          </MonthPanel>

          <div className="mt-10 mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-xl font-semibold tracking-tight">
              Coming months
            </h2>
            <p className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm text-mid">
              Each month on its own: income minus expense.
              <Link
                to="/year/$year"
                params={{ year: String(current.year) }}
                className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-mid"
              >
                Whole year
                <ChevronIcon />
              </Link>
            </p>
          </div>
          <div className="grid gap-3 sm:gap-4 @5xl:grid-cols-5">
            {coming.map((m) => (
              <MonthCard key={m.date} month={m} />
            ))}
          </div>
        </main>
      </div>

      {open && (
        <EntryPanel
          type={open}
          onTypeChange={setOpen}
          onDraft={setDraft}
          onClose={closePanel}
          onSubmit={() => {
            closePanel()
            setNotice("Preview only — entries aren't saved yet.")
          }}
          shortMonths={shortNotesOf(shown)}
          start={start}
        />
      )}

      <Toast notice={notice} />
    </div>
  )
}
