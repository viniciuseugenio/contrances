import type { MouseEvent, ReactNode } from 'react'
import { formatBRL, formatDay } from '@/lib/entries.ts'
import type { Occurrence } from '@/lib/entries.ts'
import { EditIcon, TrashIcon } from '@/components/ui/icons.tsx'

export function EntryList({
  title,
  occs,
  onEdit,
  onDelete,
}: {
  title: string
  occs: Occurrence[]
  onEdit: (o: Occurrence, el: HTMLElement) => void
  onDelete: (o: Occurrence, el: HTMLElement) => void
}) {
  const id = `list-${title.toLowerCase()}`
  return (
    <section aria-labelledby={id}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-xl font-semibold tracking-tight">
          {title}
        </h2>
        <p className="text-[15px] font-semibold">
          {formatBRL(occs.reduce((s, o) => s + o.cents, 0))}
        </p>
      </div>
      {occs.length ? (
        <div className="rounded border-2 border-line bg-surface">
          <table className="w-full text-left text-[15px]">
            <thead className="border-b-2 border-line text-[13px] text-mid">
              <tr>
                <th
                  scope="col"
                  className="w-10 py-2.5 pr-3 pl-4 font-medium @xl:w-14 @xl:pl-5"
                >
                  #
                </th>
                <th scope="col" className="py-2.5 pr-3 font-medium">
                  Description
                </th>
                <th
                  scope="col"
                  className="hidden py-2.5 pr-6 font-medium @xl:table-cell"
                >
                  Date
                </th>
                <th
                  scope="col"
                  className="hidden py-2.5 pr-6 text-right font-medium @xl:table-cell"
                >
                  Amount
                </th>
                <th scope="col" className="py-2.5 pr-4">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {occs.map((o, i) => (
                <tr
                  key={o.entry.id}
                  className="border-b border-line last:border-0"
                >
                  <td className="py-3 pr-3 pl-4 align-top text-mid @xl:pl-5 @xl:align-middle">
                    {i + 1}
                  </td>
                  {/* max-w-0 + w-full lets the description truncate instead of widening the table. */}
                  <td className="w-full max-w-0 py-3 pr-3">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="max-w-full truncate font-semibold">
                        {o.entry.description}
                      </span>
                      <span className="rounded-sm bg-track px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-mid">
                        {o.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-mid @xl:hidden">
                      {formatDay(o.date)} ·{' '}
                      <span className="font-semibold text-ink">
                        {formatBRL(o.cents)}
                      </span>
                    </p>
                  </td>
                  <td className="hidden py-3 pr-6 whitespace-nowrap text-mid @xl:table-cell">
                    {formatDay(o.date)}
                  </td>
                  <td className="hidden py-3 pr-6 text-right font-semibold whitespace-nowrap @xl:table-cell">
                    {formatBRL(o.cents)}
                  </td>
                  <td className="py-3 pr-3 @xl:pr-4">
                    <div className="flex justify-end gap-2">
                      <RowButton
                        icon={<EditIcon />}
                        label="Edit"
                        name={o.entry.description}
                        onClick={(e) => onEdit(o, e.currentTarget)}
                      />
                      <RowButton
                        icon={<TrashIcon />}
                        label="Delete"
                        name={o.entry.description}
                        onClick={(e) => onDelete(o, e.currentTarget)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded border-2 border-line bg-surface px-5 py-4 text-[15px] text-mid">
          No {title.toLowerCase()} this month.
        </p>
      )}
    </section>
  )
}

/** Icon-only on narrow screens, icon + label from @xl; the accessible name always includes the entry. */
function RowButton({
  icon,
  label,
  name,
  onClick,
}: {
  icon: ReactNode
  label: string
  name: string
  onClick: (e: MouseEvent<HTMLButtonElement>) => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex size-10 items-center justify-center gap-1.5 rounded border-2 border-line bg-page text-sm font-semibold text-ink transition-colors duration-150 hover:border-mid active:translate-y-px @xl:h-9 @xl:w-auto @xl:px-3"
    >
      {icon}
      <span className="sr-only @xl:not-sr-only">{label}</span>
      <span className="sr-only"> {name}</span>
    </button>
  )
}
