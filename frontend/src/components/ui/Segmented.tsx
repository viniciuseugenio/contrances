export function Segmented({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: string
  options: [string, string][]
  onChange: (v: string) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium text-mid">
        {legend}
      </legend>
      <div
        className={`grid grid-cols-2 gap-2 ${options.length === 3 ? 'sm:grid-cols-3' : ''}`}
      >
        {options.map(([v, label], i) => (
          <label
            key={v}
            // Three options: the third spans the row below sm so "Every N months" never wraps.
            className={`${options.length === 3 && i === 2 ? 'col-span-2 sm:col-span-1' : ''} flex h-10 cursor-pointer items-center justify-center rounded border-2 border-line bg-page px-3 text-sm font-semibold transition-colors duration-150 hover:border-mid has-checked:border-ink has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink`}
          >
            <input
              type="radio"
              name={name}
              value={v}
              checked={value === v}
              onChange={() => onChange(v)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
