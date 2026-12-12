import type { HomePageMonth } from '#/pages/HomePage'

export function SpentBar({
  month,
  long,
  className = 'mt-4',
}: {
  month: HomePageMonth
  long?: boolean
  className?: string
}) {
  const over = month.available < 0
  const spent = month.incomes > 0 ? Math.round((month.expenses / month.incomes) * 100) : null
  const width =
    spent === null
      ? month.expenses > 0
        ? 100
        : 0
      : Math.min(spent, 100)
  const label =
    spent === null
      ? 'No income this month'
      : over
        ? `${spent}% spent · over`
        : `${spent}% ${long ? 'of income spent' : 'spent'}`
  return (
    <div className={className}>
      <div
        aria-hidden
        className="relative h-2.5 overflow-hidden rounded-sm border-[1.5px] border-line bg-track"
      >
        <div
          className={`absolute inset-y-0 left-0 ${over ? 'bg-short' : 'bg-mid'}`}
          style={{ width: `${width}%` }}
        />
      </div>
      <p
        className={`mt-1.5 text-[13px] ${over ? 'font-medium text-short' : 'text-mid'}`}
      >
        {label}
      </p>
    </div>
  )
}
