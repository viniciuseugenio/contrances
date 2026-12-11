import type { ReactNode } from 'react'
import { ErrorIcon } from './icons.tsx'

export function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13px] font-medium text-mid"
      >
        {label}
      </label>
      {children}
      {error && (
        // Errors stay in ink: Short Oxide is reserved for short months (DESIGN.md).
        <p
          id={`${id}-error`}
          className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink"
        >
          <ErrorIcon />
          {error}
        </p>
      )}
    </div>
  )
}
