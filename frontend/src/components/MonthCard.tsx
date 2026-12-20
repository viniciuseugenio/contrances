import { Link } from '@tanstack/react-router'
import { formatBRL, isoMonth } from '@/lib/entries.ts'
import { Figures } from './Figures.tsx'
import { SpentBar } from './SpentBar.tsx'
import { PreviewNote } from './PreviewNote.tsx'
import { ChevronIcon } from '@/components/ui/icons.tsx'
import { getMonthName, type HomePageMonth } from '#/pages/HomePage.tsx'

/**
 * Narrow container: two-line compact card (name + available, then figures and bar).
 * Medium: one full-width row. Wide: a column card. The month name's link covers the whole card.
 */
export function MonthCard({ month }: { month: HomePageMonth }) {
  const short = month.available < 0
  const monthName = getMonthName(month.date)
  const year = month.date.split('-')[0]

  return (
    <section
      id={`month-${month.date}`}
      className="relative scroll-mt-6 grid grid-cols-[1fr_auto] items-start gap-x-4 rounded border-2 border-line bg-surface p-4 transition-colors duration-150 has-[a:hover]:border-mid has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink @xl:grid-cols-[10rem_1fr_8rem_9rem] @xl:items-center @xl:gap-x-6 @xl:p-5 @5xl:flex @5xl:flex-col @5xl:items-stretch @5xl:gap-0"
    >
      <h3 className="col-start-1 row-start-1 text-lg font-semibold">
        <Link
          to="/month/$month"
          params={{ month: month.date }}
          className="inline-flex items-center gap-1 after:absolute after:inset-0 focus-visible:outline-none"
        >
          {monthName}
          <span className="font-normal text-mid @5xl:hidden">{year}</span>
          <span className="text-mid">
            <ChevronIcon />
          </span>
        </Link>
        <span className="hidden text-[13px] font-normal text-mid @5xl:block">
          {year}
        </span>
      </h3>
      <div className="col-span-2 mt-3 @xl:col-span-1 @xl:col-start-2 @xl:row-start-1 @xl:mt-0 @5xl:mt-3">
        <Figures month={month} small />
      </div>
      <SpentBar
        month={month}
        className="col-span-2 mt-3 @xl:col-span-1 @xl:col-start-3 @xl:row-start-1 @xl:mt-0 @5xl:mt-4"
      />
      <p
        className={`col-start-2 row-start-1 text-right @xl:col-start-4 @5xl:mt-auto @5xl:pt-5 @5xl:text-left ${short ? 'text-short' : ''}`}
      >
        <span className="block text-xl leading-tight font-semibold tracking-[-0.02em] @xl:text-[1.625rem]">
          {formatBRL(Math.abs(month.available * 100))}
        </span>
        <span className={`block text-sm ${short ? 'font-medium' : 'text-mid'}`}>
          {short ? 'short' : 'available'}
        </span>
      </p>
      <PreviewNote
        month={month}
        className="col-span-full mt-3 @xl:mt-4 @5xl:mt-3"
      />
    </section>
  )
}
