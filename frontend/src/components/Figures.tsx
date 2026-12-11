import { formatBRL } from '@/lib/entries.ts'
import type { Month } from '@/lib/months.ts'

export function Figures({ month, small }: { month: Month; small?: boolean }) {
  const row = `flex justify-between gap-3 border-b border-line ${small ? 'py-2 text-sm' : 'py-3 text-[15px]'}`
  return (
    <dl className={small ? 'grid grid-cols-2 gap-x-4 @xl:block' : undefined}>
      <div className={row}>
        <dt className="text-mid">Income</dt>
        <dd className="font-semibold">{formatBRL(month.income)}</dd>
      </div>
      <div className={row}>
        <dt className="text-mid">Expense</dt>
        <dd className="font-semibold">{formatBRL(month.expense)}</dd>
      </div>
    </dl>
  )
}
