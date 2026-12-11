import { Link, useParams } from '@tanstack/react-router'
import { formatBRL, monthIndexOf } from '@/lib/entries.ts'
import { buildMonths } from '@/lib/months.ts'
import { sampleEntries } from '@/lib/sampleEntries.ts'
import { MonthRow } from '@/components/MonthRow.tsx'
import { NotFound } from '@/components/NotFound.tsx'
import { SiteHeader } from '@/components/SiteHeader.tsx'
import { ChevronIcon } from '@/components/ui/icons.tsx'
import { navLink } from '@/components/ui/styles.ts'

export function YearPage() {
  const { year: param } = useParams({ from: '/year/$year' })
  const year = Number(param)
  const now = monthIndexOf(new Date())

  if (!/^\d{4}$/.test(param)) {
    return (
      <NotFound
        title="That isn't a year"
        hint="Year pages look like /year/2027."
      />
    )
  }

  const months = buildMonths(sampleEntries(now), null, year * 12, 12)
  const income = months.reduce((s, m) => s + m.income, 0)
  const expense = months.reduce((s, m) => s + m.expense, 0)
  const left = income - expense
  const shortCount = months.filter((m) => m.available < 0).length
  const empty = !income && !expense

  return (
    <div className="min-h-screen pb-12">
      <SiteHeader />
      <main className="@container mx-auto max-w-[1440px] px-5 pt-4 sm:px-8 sm:pt-6 lg:px-12">
        <nav
          aria-label="Years"
          className="mb-4 flex items-center justify-between gap-4"
        >
          <Link to="/" className={navLink}>
            <ChevronIcon dir="left" />
            All months
          </Link>
          <div className="flex gap-1">
            <Link
              to="/year/$year"
              params={{ year: String(year - 1) }}
              className={navLink}
              aria-label={`Previous year, ${year - 1}`}
            >
              <ChevronIcon dir="left" />
              {year - 1}
            </Link>
            <Link
              to="/year/$year"
              params={{ year: String(year + 1) }}
              className={navLink}
              aria-label={`Next year, ${year + 1}`}
            >
              {year + 1}
              <ChevronIcon />
            </Link>
          </div>
        </nav>

        <h1 className="text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">
          {year}
        </h1>
        {/* nowrap per figure: a line may break between figures, never inside "R$ 1,00 out". */}
        <p className="mt-3 text-[15px] text-mid">
          <span className="whitespace-nowrap">
            <span className="font-semibold text-ink">{formatBRL(income)}</span>{' '}
            in
          </span>{' '}
          ·{' '}
          <span className="whitespace-nowrap">
            <span className="font-semibold text-ink">{formatBRL(expense)}</span>{' '}
            out
          </span>{' '}
          ·{' '}
          <span
            className={`font-semibold whitespace-nowrap ${left < 0 ? 'text-short' : 'text-ink'}`}
          >
            {formatBRL(Math.abs(left))} {left < 0 ? 'short' : 'left'}
          </span>
          {shortCount > 0 && (
            <>
              {' '}
              ·{' '}
              <span className="font-medium text-short">
                {shortCount === 1
                  ? '1 month short'
                  : `${shortCount} months short`}
              </span>
            </>
          )}
        </p>

        {empty && (
          <p className="mt-6 text-[15px] font-semibold">
            Nothing recorded for {year} yet.
          </p>
        )}

        <div className="mt-8 rounded border-2 border-line bg-surface">
          <table className="w-full text-left text-[15px]">
            <thead className="border-b-2 border-line text-[13px] text-mid">
              <tr>
                <th
                  scope="col"
                  className="py-2.5 pr-3 pl-4 font-medium @xl:pl-5"
                >
                  Month
                </th>
                <th
                  scope="col"
                  className="hidden py-2.5 pr-6 text-right font-medium @3xl:table-cell"
                >
                  Income
                </th>
                <th
                  scope="col"
                  className="hidden py-2.5 pr-6 text-right font-medium @3xl:table-cell"
                >
                  Expense
                </th>
                <th
                  scope="col"
                  className="py-2.5 pr-4 text-right font-medium @3xl:pr-6"
                >
                  Available
                </th>
                <th
                  scope="col"
                  className="hidden w-56 py-2.5 pr-6 font-medium @3xl:table-cell"
                >
                  Spent
                </th>
                <th scope="col" className="w-10">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <MonthRow
                  key={m.index}
                  month={m}
                  current={m.index === now}
                  past={m.index < now}
                />
              ))}
            </tbody>
            {/* The header summary already carries the totals on narrow screens. */}
            <tfoot className="hidden border-t-2 border-mid font-semibold @3xl:table-footer-group">
              <tr>
                <th scope="row" className="py-3 pr-3 pl-5 text-left">
                  Total
                </th>
                <td className="py-3 pr-6 text-right">{formatBRL(income)}</td>
                <td className="py-3 pr-6 text-right">{formatBRL(expense)}</td>
                <td
                  className={`py-3 pr-6 text-right ${left < 0 ? 'text-short' : ''}`}
                >
                  {formatBRL(Math.abs(left))}
                  {left < 0 && (
                    <span className="ml-1 text-sm font-medium">short</span>
                  )}
                </td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>

        <p className="mt-8 text-[13px] text-mid">
          Sample figures. Entries aren't saved yet.
        </p>
      </main>
    </div>
  )
}
