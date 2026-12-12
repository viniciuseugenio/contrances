import type { HomePageMonth } from '#/pages/HomePage'
import { formatBRL } from '@/lib/entries.ts'

/** What the entry being drafted changes in this month, and what the month showed before. */
export function PreviewNote({
  month,
  className,
}: {
  month: HomePageMonth
  className: string
}) {
  const p = month.preview
  if (!p) return null
  const parts = (['expense', 'income'] as const)
    .filter((t) => p[t])
    .map(
      (t) =>
        `${p[t] > 0 ? 'Adds' : 'Removes'} ${formatBRL(Math.abs(p[t]))} ${t}`,
    )
  return (
    <p className={`rounded-sm bg-track px-2.5 py-1.5 text-[13px] ${className}`}>
      <span className="font-semibold">{parts.join(', ')}</span>
      <span className="text-mid">
        {' '}
        · was {formatBRL(Math.abs(p.wasAvailable))}{' '}
        {p.wasAvailable < 0 ? 'short' : 'available'}
      </span>
    </p>
  )
}
