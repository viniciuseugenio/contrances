import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { isoMonth, monthIndexOf } from '@/lib/entries.ts'
import type { Entry, EntryType } from '@/lib/entries.ts'
import { buildMonths, previewable, shortNotesOf } from '@/lib/months.ts'
import { sampleEntries } from '@/lib/sampleEntries.ts'
import { useIsDesktop } from '@/hooks/useIsDesktop.ts'
import { useNotice } from '@/hooks/useNotice.ts'
import { HomeSkeleton } from '@/components/HomeSkeleton.tsx'
import { EntryPanel } from '@/components/EntryPanel.tsx'
import { MonthPanel } from '@/components/MonthPanel.tsx'
import { MonthCard } from '@/components/MonthCard.tsx'
import { SiteHeader } from '@/components/SiteHeader.tsx'
import { Toast } from '@/components/ui/Toast.tsx'
import { ChevronIcon } from '@/components/ui/icons.tsx'
import { useQuery } from '@tanstack/react-query'
import { customFetch } from '#/lib/api'

export type MonthTotals = { expenses: number[]; incomes: number[] }
type HomePageData = Record<string, MonthTotals>

export function getMonthName(date: string) {
  const [year, month] = date.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'long' })
}

export function HomePage() {
  const { data, isPending } = useQuery<HomePageData>({
    queryKey: ['home-page'],
    queryFn: async () => await customFetch('months/home-page/'),
  })

  const newMonths = Object.entries(data ?? {});
  const [newCurrentMonth, ...newComing] = newMonths;
  console.log('this the current', newCurrentMonth);
  console.log('the rest', newComing);

  const start = monthIndexOf(new Date())
  const entries = sampleEntries(start)
  const [open, setOpen] = useState<EntryType | null>(null)
  const [draft, setDraft] = useState<Entry | null>(null)
  const [notice, setNotice] = useNotice()
  const trigger = useRef<HTMLElement | null>(null)
  const months = buildMonths(
    entries,
    open && previewable(draft) ? [...entries, draft] : null,
    start,
    6,
  )
  const [current, ...coming] = months
  const desktop = useIsDesktop()
  // Keep the first month the draft newly pushes short in view.
  const firstNewShort = months.find(
    (m) => m.preview && m.available < 0 && m.preview.wasAvailable >= 0,
  )?.index

  useEffect(() => {
    if (!desktop || firstNewShort === undefined) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`month-${firstNewShort}`)?.scrollIntoView({
      block: 'nearest',
      behavior: reduce ? 'auto' : 'smooth',
    })
  }, [firstNewShort, desktop])

  const openPanel = (type: EntryType) => {
    if (!open) trigger.current = document.activeElement as HTMLElement | null
    setOpen(type)
  }
  const closePanel = () => {
    setOpen(null)
    setDraft(null)
    trigger.current?.focus()
  }

  if (isPending) {
    return (
      <div className="min-h-screen pb-24 sm:pb-12">
        <SiteHeader />
        <main className="@container mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 sm:pt-8 lg:px-12">
          <HomeSkeleton />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen lg:flex">
      <div inert={!!open && !desktop} className="min-w-0 flex-1 pb-24 sm:pb-12">
        <SiteHeader />

        <main className="@container mx-auto max-w-[1440px] px-5 pt-6 sm:px-8 sm:pt-8 lg:px-12">
          <MonthPanel
            month={newCurrentMonth}
            current
            onAdd={openPanel}
            showActions={!open}
          >
            <Link
              to="/month/$month"
              params={{ month: isoMonth(current.index) }}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-mid"
            >
              {current.name}&rsquo;s entries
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
              <MonthCard key={m.index} month={m} />
            ))}
          </div>

          <p className="mt-8 text-[13px] text-mid">
            Sample figures. Entries aren't saved yet.
          </p>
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
          shortMonths={shortNotesOf(months)}
          start={start}
        />
      )}

      <Toast notice={notice} />
    </div>
  )
}
