import type { ReactNode, Ref } from 'react'
import { inputClass } from './inputClass.ts'

export function Select({
  id,
  value,
  onChange,
  invalid = false,
  ref,
  children,
}: {
  id: string
  value: string
  onChange: (v: string) => void
  invalid?: boolean
  ref?: Ref<HTMLSelectElement>
  children: ReactNode
}) {
  return (
    <div className="relative">
      <select
        ref={ref}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={`${inputClass(invalid)} appearance-none pr-10`}
      >
        {children}
      </select>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-mid"
      >
        <path
          d="M3 5l4 4 4-4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}
