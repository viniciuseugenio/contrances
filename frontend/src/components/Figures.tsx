import type { HomePageMonth } from '#/pages/HomePage';
import { formatBRL } from '@/lib/entries.ts'

export function Figures({ month, small }: { month: HomePageMonth; small?: boolean }) {
  const row = `flex justify-between gap-3 border-b border-line ${small ? 'py-2 text-sm' : 'py-3 text-[15px]'}`
  return (
    <dl className={small ? 'grid grid-cols-2 gap-x-4 @xl:block' : undefined}>
      <div className={row}>
        <dt className="text-mid">Income</dt>
        <dd className="font-semibold">{formatBRL(month.incomes * 100)}</dd>
      </div>
      <div className={row}>
        <dt className="text-mid">Expense</dt>
        <dd className="font-semibold">{formatBRL(month.expenses * 100)}</dd>
      </div>
    </dl>
  )
}
