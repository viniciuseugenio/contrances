import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  CATEGORIES,
  formatBRL,
  formatDecimal,
  isoMonth,
  monthIndex,
  monthShort,
  splitInstallments,
  validate,
} from '@/lib/entries.ts'
import type { Entry, EntryType, Errors, Repeat } from '@/lib/entries.ts'
import type { ShortNote } from '@/lib/months.ts'
import { useIsDesktop } from '@/hooks/useIsDesktop.ts'
import { Field } from '@/components/ui/Field.tsx'
import { Select } from '@/components/ui/Select.tsx'
import { Segmented } from '@/components/ui/Segmented.tsx'
import { inputClass } from '@/components/ui/inputClass.ts'
import { CloseIcon } from '@/components/ui/icons.tsx'
import { primaryButton, secondaryButton } from '@/components/ui/styles.ts'

type RepeatKind = Repeat['kind']

const REPEAT_LABELS: Record<RepeatKind, string> = {
  once: 'One-off',
  installments: 'Installments',
  monthly: 'Monthly',
  every: 'Every N months',
}

const REPEATS: Record<EntryType, RepeatKind[]> = {
  expense: ['once', 'installments', 'monthly', 'every'],
  income: ['once', 'monthly', 'every'],
}

// Last category picked per type, kept for the session so the next entry defaults to it.
const lastCategory: Partial<Record<EntryType, string>> = {}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

type Props = {
  type: EntryType
  onTypeChange: (type: EntryType) => void
  onDraft: (entry: Entry) => void
  onClose: () => void
  onSubmit: (entry: Entry) => void
  /** Months the draft touches that end up short; wasShort marks those already short before it. */
  shortMonths: ShortNote[]
  start: number
  /** Prefilled values: a preset date for a new entry, or the entry being edited. */
  initial?: Partial<Entry>
  /** Editing the whole series, or one month's occurrence (repeat is fixed then). */
  edit?: { scope: 'series' } | { scope: 'occurrence'; monthName: string }
}

export function EntryPanel({
  type,
  onTypeChange,
  onDraft,
  onClose,
  onSubmit,
  shortMonths,
  start,
  initial = {},
  edit,
}: Props) {
  const r = initial.repeat
  const [amountCents, setAmountCents] = useState(initial.amountCents ?? 0)
  const [description, setDescription] = useState(initial.description ?? '')
  const [category, setCategory] = useState(
    initial.category ?? lastCategory[type] ?? CATEGORIES[type][0],
  )
  const [date, setDate] = useState(initial.date ?? today())
  const [kind, setKind] = useState<RepeatKind>(r?.kind ?? 'once')
  const [count, setCount] = useState(
    r?.kind === 'installments' ? String(r.count) : '10',
  )
  const [months, setMonths] = useState(
    r?.kind === 'every' ? String(r.months) : '2',
  )
  const [until, setUntil] = useState(
    (r?.kind === 'monthly' || r?.kind === 'every') && r.until ? r.until : '',
  )
  const [touched, setTouched] = useState<
    Partial<Record<keyof Errors, boolean>>
  >({})
  const [submitted, setSubmitted] = useState(false)
  const amountRef = useRef<HTMLInputElement>(null)

  // Switching type keeps amount and date; drops what the other type can't have.
  useEffect(() => {
    if (!REPEATS[type].includes(kind)) setKind('once')
    if (!CATEGORIES[type].includes(category))
      setCategory(lastCategory[type] ?? CATEGORIES[type][0])
  }, [type])

  useEffect(() => amountRef.current?.focus(), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  const desktop = useIsDesktop()

  const repeat: Repeat =
    kind === 'installments'
      ? { kind, count: Number(count) }
      : kind === 'every'
        ? { kind, months: Number(months), until: until || undefined }
        : kind === 'monthly'
          ? { kind, until: until || undefined }
          : { kind }
  const entry: Entry = {
    type,
    amountCents,
    description,
    category,
    date,
    repeat,
  }
  const errors = validate(entry)
  const show = (f: keyof Errors) =>
    submitted || touched[f] ? errors[f] : undefined
  const blur = (f: keyof Errors) => () =>
    setTouched((t) => ({ ...t, [f]: true }))

  useEffect(
    () => onDraft(entry),
    [
      type,
      amountCents,
      description,
      category,
      date,
      kind,
      count,
      months,
      until,
    ],
  )

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const firstInvalid = (
      ['amount', 'description', 'count', 'months', 'until'] as const
    ).find((f) => errors[f])
    if (firstInvalid) return document.getElementById(firstInvalid)?.focus()
    if (!edit) lastCategory[type] = category
    onSubmit(entry)
  }

  const noun = type === 'expense' ? 'expense' : 'income'
  const first = date ? monthIndex(date) : start

  return (
    <aside
      role="dialog"
      aria-modal={!desktop}
      aria-labelledby="entry-title"
      className="fixed inset-0 z-20 flex flex-col overflow-y-auto bg-surface lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-[480px] lg:shrink-0 lg:border-l-2 lg:border-line"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b-2 border-line px-5 sm:px-8">
        <h2 id="entry-title" className="text-xl font-semibold tracking-tight">
          {edit ? 'Edit' : 'New'} {noun}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 grid size-10 place-items-center rounded text-mid transition-colors duration-150 hover:bg-track hover:text-ink"
        >
          <CloseIcon />
        </button>
      </div>

      <form noValidate onSubmit={submit} className="flex flex-1 flex-col">
        <div className="flex-1 space-y-5 px-5 py-5 sm:px-8">
          <Segmented
            legend="Type"
            name="type"
            value={type}
            options={(['expense', 'income'] as const).map((v) => [
              v,
              v === 'expense' ? 'Expense' : 'Income',
            ])}
            onChange={(v) => onTypeChange(v as EntryType)}
          />

          <Field
            id="amount"
            label={kind === 'installments' ? 'Total amount' : 'Amount'}
            error={show('amount')}
          >
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl font-medium text-mid">
                R$
              </span>
              <input
                ref={amountRef}
                id="amount"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0,00"
                value={amountCents ? formatDecimal(amountCents) : ''}
                onChange={(e) =>
                  setAmountCents(
                    Number(e.target.value.replace(/\D/g, '').slice(0, 11)) || 0,
                  )
                }
                onBlur={blur('amount')}
                aria-invalid={!!show('amount')}
                aria-describedby={show('amount') ? 'amount-error' : undefined}
                className={`${inputClass(!!show('amount'), 'w-full text-3xl')} h-14 pl-14 font-semibold tracking-[-0.02em] placeholder:text-line`}
              />
            </div>
          </Field>

          <Field
            id="description"
            label="Description"
            error={show('description')}
          >
            <input
              id="description"
              maxLength={80}
              placeholder={type === 'expense' ? 'e.g. Notebook' : 'e.g. Salary'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={blur('description')}
              aria-invalid={!!show('description')}
              aria-describedby={
                show('description') ? 'description-error' : undefined
              }
              className={inputClass(!!show('description'))}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="category" label="Category">
              <Select id="category" value={category} onChange={setCategory}>
                {CATEGORIES[type].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </Field>
            <Field
              id="date"
              label={kind === 'installments' ? 'First installment' : 'Date'}
            >
              <input
                id="date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value || today())}
                className={inputClass(false)}
              />
            </Field>
          </div>

          {edit?.scope === 'occurrence' ? (
            <p className="rounded-sm bg-track px-4 py-3 text-sm">
              Only {edit.monthName} changes. The rest of the series stays as it
              is.
            </p>
          ) : (
            <Segmented
              legend="Repeat"
              name="repeat"
              value={kind}
              options={REPEATS[type].map((k) => [k, REPEAT_LABELS[k]])}
              onChange={(v) => setKind(v as RepeatKind)}
            />
          )}

          {kind === 'installments' && (
            <Field
              id="count"
              label="Number of installments"
              error={show('count')}
            >
              <div className="flex items-center gap-4">
                <input
                  id="count"
                  inputMode="numeric"
                  autoComplete="off"
                  value={count}
                  onChange={(e) =>
                    setCount(e.target.value.replace(/\D/g, '').slice(0, 2))
                  }
                  onBlur={blur('count')}
                  aria-invalid={!!show('count')}
                  aria-describedby={
                    show('count') ? 'count-error' : 'count-hint'
                  }
                  className={inputClass(
                    !!show('count'),
                    'w-24 shrink-0 text-base',
                  )}
                />
                <p
                  id="count-hint"
                  className="text-sm font-medium whitespace-nowrap text-ink"
                >
                  {installmentHint(amountCents, Number(count))}
                </p>
              </div>
            </Field>
          )}

          {kind === 'every' && (
            <Field
              id="months"
              label="Every how many months"
              error={show('months')}
            >
              <input
                id="months"
                inputMode="numeric"
                autoComplete="off"
                value={months}
                onChange={(e) =>
                  setMonths(e.target.value.replace(/\D/g, '').slice(0, 2))
                }
                onBlur={blur('months')}
                aria-invalid={!!show('months')}
                aria-describedby={show('months') ? 'months-error' : undefined}
                className={inputClass(!!show('months'), 'w-24 text-base')}
              />
            </Field>
          )}

          {(kind === 'monthly' || kind === 'every') && (
            <Field id="until" label="Until" error={show('until')}>
              {/* A select, not <input type="month">: Firefox and Safari render that as free text. */}
              <Select
                id="until"
                value={until}
                onChange={setUntil}
                invalid={!!show('until')}
              >
                <option value="">No end</option>
                {untilOptions(first, until).map((m) => (
                  <option key={m} value={isoMonth(m)}>
                    {monthShort(m)}
                  </option>
                ))}
              </Select>
            </Field>
          )}

          {amountCents > 0 &&
            !errors.count &&
            !errors.months &&
            !errors.until && (
              <div
                aria-live="polite"
                className="rounded-sm bg-track px-4 py-3 text-sm"
              >
                <p className="font-semibold">{schedule(entry, first)}</p>
                {shortMonths.some((m) => !m.wasShort) && (
                  <p className="mt-1 font-medium text-short">
                    Leaves{' '}
                    {shortMonths
                      .filter((m) => !m.wasShort)
                      .map((m) => `${m.name} short by ${formatBRL(m.cents)}`)
                      .join(', ')}
                  </p>
                )}
                {shortMonths
                  .filter((m) => m.wasShort)
                  .map((m) => (
                    <p key={m.name} className="mt-1 text-mid">
                      {m.name} was already short; now short by{' '}
                      {formatBRL(m.cents)}
                    </p>
                  ))}
                {!shortMonths.length && (
                  <p className="mt-1 text-mid">No month goes short.</p>
                )}
              </div>
            )}
        </div>

        <div className="sticky bottom-0 flex gap-3 border-t-2 border-line bg-surface px-5 py-4 sm:px-8">
          <button type="submit" className={`h-12 flex-1 ${primaryButton}`}>
            {edit ? 'Save changes' : `Add ${noun}`}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`h-12 ${secondaryButton}`}
          >
            Cancel
          </button>
        </div>
      </form>
    </aside>
  )
}

/** Five years of end months from the start month; keeps an earlier picked month listed so the error can show it. */
function untilOptions(first: number, until: string) {
  const picked = until ? monthIndex(until) : first
  const from = Math.min(first, Number.isFinite(picked) ? picked : first)
  return Array.from({ length: first + 60 - from }, (_, i) => from + i)
}

function installmentHint(total: number, count: number) {
  if (!(total > 0) || !(Number.isInteger(count) && count >= 2 && count <= 48))
    return 'Total is split evenly.'
  const [head, rest] = splitInstallments(total, count)
  return head === rest
    ? `${count}× ${formatBRL(rest)}`
    : `${formatBRL(head)} first, then ${count - 1}× ${formatBRL(rest)}`
}

function schedule(e: Entry, first: number) {
  const r = e.repeat
  const amount = formatBRL(e.amountCents)
  if (r.kind === 'once') return `${amount} once, in ${monthShort(first)}`
  if (r.kind === 'installments') {
    return `${installmentHint(e.amountCents, r.count)}, ${monthShort(first)} to ${monthShort(first + r.count - 1)}`
  }
  const step = r.kind === 'monthly' ? 'Every month' : `Every ${r.months} months`
  return `${amount} ${step.toLowerCase()} from ${monthShort(first)}${r.until ? ` to ${monthShort(monthIndex(r.until))}` : ', no end'}`
}
