import { Link } from '@tanstack/react-router'
import { formatBRL, isoMonth } from '@/lib/entries.ts'
import type { Month } from '@/lib/months.ts'
import { SpentBar } from './SpentBar.tsx'
import { ChevronIcon } from '@/components/ui/icons.tsx'

/**
 * Narrow: month + available, then income · expense and the bar under the name.
 * From @3xl: one column per figure. The month name's link covers the whole row.
 */
export function MonthRow({
  month: m,
  current,
  past,
}: {
  month: Month
  current: boolean
  past: boolean
}) {
  const short = m.available < 0
  return (
    <tr
      className={`relative border-b border-line transition-colors duration-150 last:border-0 has-[a:hover]:bg-page has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ink ${past ? 'text-mid' : ''}`}
    >
      <th
        scope="row"
        className="py-3 pr-3 pl-4 text-left align-top font-normal @xl:pl-5 @3xl:align-middle"
      >
        <div className="flex items-center gap-2">
          <Link
            to="/month/$month"
            params={{ month: isoMonth(m.index) }}
            className="font-semibold after:absolute after:inset-0 focus-visible:outline-none"
          >
            {m.name}
          </Link>
          {current && (
            <span className="rounded-[3px] bg-mid px-2 py-0.5 text-xs font-semibold text-page">
              This month
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-mid @3xl:hidden">
          <span className="whitespace-nowrap">{formatBRL(m.income)} in</span> ·{' '}
          <span className="whitespace-nowrap">{formatBRL(m.expense)} out</span>
        </p>
        <SpentBar month={m} className="mt-2 max-w-64 @3xl:hidden" />
      </th>
      <td className="hidden py-3 pr-6 text-right whitespace-nowrap @3xl:table-cell">
        {formatBRL(m.income)}
      </td>
      <td className="hidden py-3 pr-6 text-right whitespace-nowrap @3xl:table-cell">
        {formatBRL(m.expense)}
      </td>
      <td
        className={`py-3 pr-4 text-right align-top font-semibold whitespace-nowrap @3xl:pr-6 @3xl:align-middle ${short ? 'text-short' : past ? '' : 'text-ink'}`}
      >
        {formatBRL(Math.abs(m.available))}
        <span
          className={`block text-sm font-medium @3xl:ml-1 @3xl:inline ${short ? '' : 'text-mid'}`}
        >
          {short ? 'short' : <span className="@3xl:sr-only">available</span>}
        </span>
      </td>
      <td className="hidden py-3 pr-6 @3xl:table-cell">
        <SpentBar month={m} className="" />
      </td>
      <td className="pr-4 align-top text-mid @3xl:align-middle">
        <span className="mt-3.5 block @3xl:mt-0">
          <ChevronIcon />
        </span>
      </td>
    </tr>
  )
}
