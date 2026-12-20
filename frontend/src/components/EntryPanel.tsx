import { useEffect } from 'react'
import {
  CATEGORIES,
  formatBRL,
  formatDecimal,
  isIsoMonth,
  isoMonth,
  monthIndex,
  monthShort,
  splitInstallments,
} from '@/lib/entries.ts'
import type { Entry, EntryType, Repeat, RepeatKeys } from '@/lib/entries.ts'
import type { ShortNote } from '@/lib/months.ts'
import { useIsDesktop } from '@/hooks/useIsDesktop.ts'
import { Field } from '@/components/ui/Field.tsx'
import { Select } from '@/components/ui/Select.tsx'
import { Segmented } from '@/components/ui/Segmented.tsx'
import { inputClass } from '@/components/ui/inputClass.ts'
import { CloseIcon } from '@/components/ui/icons.tsx'
import { primaryButton, secondaryButton } from '@/components/ui/styles.ts'
import { Controller, useForm } from 'react-hook-form'
import type { FieldErrors, Resolver } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createEntry } from '#/features/transactions/api'
import { toast } from 'sonner'
import { financesQueries } from '#/features/transactions/queries'

type RepeatKind = Repeat['kind']

type FormValues = {
  amount: number
  description: string
  category: string
  date: string
  repeat: RepeatKeys
  installments: string
  until: string
  intervalMonths: string
}

const REPEAT_LABELS: Record<RepeatKind, string> = {
  one_off: 'One-off',
  installments: 'Installments',
  monthly: 'Monthly',
  every_n_months: 'Every N months',
}

const REPEATS: Record<EntryType, RepeatKind[]> = {
  expense: ['one_off', 'installments', 'monthly', 'every_n_months'],
  income: ['one_off', 'monthly', 'every_n_months'],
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
  /** The draft once it is complete enough to project into the months; null otherwise. */
  onDraft: (entry: Entry | null) => void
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
  shortMonths,
  start,
  initial = {},
  edit,
}: Props) {
  const queryClient = useQueryClient();
  const {
    register,
    control,
    watch,
    setValue,
    setFocus,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    mode: 'onTouched',
    resolver,
    defaultValues: {
      amount: initial.amount ?? 0,
      description: initial.description ?? '',
      category: initial.category ?? lastCategory[type] ?? CATEGORIES[type][0],
      date: initial.date ?? today(),
      repeat: 'one_off',
      installments: undefined,
      until: undefined,
      intervalMonths: undefined,
    },
  })
  const values = watch()
  const {
    amount,
    description,
    category,
    date,
    repeat,
    installments,
    until,
    intervalMonths,
  } = values

  // Switching type keeps amount and date; drops what the other type can't have.
  useEffect(() => {
    if (!REPEATS[type].includes(repeat)) setValue('repeat', 'one_off')
    if (!CATEGORIES[type].includes(category))
      setValue('category', lastCategory[type] ?? CATEGORIES[type][0])
  }, [type])

  useEffect(() => setFocus('amount'), [setFocus])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  const desktop = useIsDesktop()

  // The form fields are the Entry fields; only the type lives outside the form.
  const entry: Entry = { ...values, type }
  // Live check for the schedule preview; field errors come from formState once touched.
  const live = check(values)
  const previewable =
    amount > 0 && !live.installments && !live.intervalMonths && !live.until

  useEffect(
    () => onDraft(previewable ? entry : null),
    [type, amount, description, category, date, repeat, installments, intervalMonths, until],
  )

  const { mutate } = useMutation({
    mutationFn: (data: Entry) => createEntry(data),
    onSuccess: () => {
      // all(): installments and repeats land in other months too, so refresh every cached month.
      queryClient.invalidateQueries({ queryKey: financesQueries.all() })
      toast.success("Expense created successfully!")
      onClose()
    }
  })

  const submit = handleSubmit((v) => {
    if (!edit) lastCategory[type] = v.category
    mutate({ ...v, amount: String(v.amount / 100), type })
  })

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
            label={repeat === 'installments' ? 'Total amount' : 'Amount'}
            error={errors.amount?.message}
          >
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-xl font-medium text-mid">
                R$
              </span>
              {/* Controlled: shows formatted reais but stores cents. */}
              <Controller
                control={control}
                name="amount"
                render={({ field }) => (
                  <input
                    ref={field.ref}
                    id="amount"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="0,00"
                    value={field.value ? formatDecimal(field.value) : ''}
                    onChange={(e) =>
                      field.onChange(
                        Number(
                          e.target.value.replace(/\D/g, '').slice(0, 11),
                        ) || 0,
                      )
                    }
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.amount}
                    aria-describedby={
                      errors.amount ? 'amount-error' : undefined
                    }
                    className={`${inputClass(!!errors.amount, 'w-full text-3xl')} h-14 pl-14 font-semibold tracking-[-0.02em] placeholder:text-line`}
                  />
                )}
              />
            </div>
          </Field>

          <Field
            id="description"
            label="Description"
            error={errors.description?.message}
          >
            <input
              id="description"
              maxLength={80}
              placeholder={type === 'expense' ? 'e.g. Notebook' : 'e.g. Salary'}
              {...register('description')}
              aria-invalid={!!errors.description}
              aria-describedby={
                errors.description ? 'description-error' : undefined
              }
              className={inputClass(!!errors.description)}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="category" label="Category">
              <Select
                id="category"
                value={category}
                onChange={(v) => setValue('category', v)}
              >
                {CATEGORIES[type].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </Field>
            <Field
              id="date"
              label={repeat === 'installments' ? 'First installment' : 'Date'}
            >
              <input
                id="date"
                type="date"
                required
                {...register('date', {
                  deps: 'until',
                  // Clearing the picker falls back to today, as a date is always needed.
                  onChange: (e) => !e.target.value && setValue('date', today()),
                })}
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
              value={repeat}
              options={REPEATS[type].map((k) => [k, REPEAT_LABELS[k]])}
              onChange={(v) => setValue('repeat', v as RepeatKind)}
            />
          )}

          {repeat === 'installments' && (
            <Field
              id="count"
              label="Number of installments"
              error={errors.installments?.message}
            >
              <div className="flex items-center gap-4">
                <input
                  id="count"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={2}
                  {...register('installments')}
                  aria-invalid={!!errors.installments}
                  aria-describedby={errors.installments ? 'count-error' : 'count-hint'}
                  className={inputClass(
                    !!errors.installments,
                    'w-24 shrink-0 text-base',
                  )}
                />
                <p
                  id="count-hint"
                  className="text-sm font-medium whitespace-nowrap text-ink"
                >
                  {installmentHint(amount, Number(installments))}
                </p>
              </div>
            </Field>
          )}

          {repeat === 'every_n_months' && (
            <Field
              id="months"
              label="Every how many months"
              error={errors.intervalMonths?.message}
            >
              <input
                id="months"
                inputMode="numeric"
                autoComplete="off"
                maxLength={2}
                {...register('intervalMonths')}
                aria-invalid={!!errors.intervalMonths}
                aria-describedby={errors.intervalMonths ? 'months-error' : undefined}
                className={inputClass(!!errors.intervalMonths, 'w-24 text-base')}
              />
            </Field>
          )}

          {(repeat === 'monthly' || repeat === 'every_n_months') && (
            <Field id="until" label="Until" error={errors.until?.message}>
              {/* A select, not <input type="month">: Firefox and Safari render that as free text. */}
              <Controller
                control={control}
                name="until"
                render={({ field }) => (
                  <Select
                    ref={field.ref}
                    id="until"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={!!errors.until}
                  >
                    <option value="">No end</option>
                    {untilOptions(first, until).map((m) => (
                      <option key={m} value={isoMonth(m)}>
                        {monthShort(m)}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
          )}

          {previewable && (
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

type Errors = Partial<Record<keyof FormValues, string>>

// The form's rules, keyed by field name; the resolver and the live preview both use them.
function check(v: FormValues): Errors {
  const errors: Errors = {}
  const count = Number(v.installments)
  const months = Number(v.intervalMonths)
  if (!(v.amount > 0)) errors.amount = 'Enter an amount above R$ 0,00'
  if (!v.description.trim()) errors.description = 'Add a short description'
  if (
    v.repeat === 'installments' &&
    !(Number.isInteger(count) && count >= 2 && count <= 48)
  )
    errors.installments = 'Installments must be between 2 and 48'
  if (
    v.repeat === 'every_n_months' &&
    !(Number.isInteger(months) && months >= 2 && months <= 12)
  )
    errors.intervalMonths = 'Repeat every 2 to 12 months'
  if (
    (v.repeat === 'monthly' || v.repeat === 'every_n_months') &&
    v.until
  ) {
    if (!isIsoMonth(v.until)) errors.until = 'Pick an end month from the list'
    else if (monthIndex(v.until) < monthIndex(v.date))
      errors.until = 'End month must be on or after the start date'
  }
  return errors
}

const resolver: Resolver<FormValues> = (values) => {
  const errors = check(values)
  return Object.keys(errors).length
    ? {
        values: {},
        errors: Object.fromEntries(
          Object.entries(errors).map(([k, message]) => [
            k,
            { type: 'validate', message },
          ]),
        ) as FieldErrors<FormValues>,
      }
    : { values, errors: {} }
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
  const amount = formatBRL(e.amount)
  if (e.repeat === 'installments') {
    const count = Number(e.installments)
    return `${installmentHint(e.amount, count)}, ${monthShort(first)} to ${monthShort(first + count - 1)}`
  }
  if (e.repeat === 'monthly' || e.repeat === 'every_n_months') {
    const step =
      e.repeat === 'monthly' ? 'every month' : `every ${e.intervalMonths} months`
    return `${amount} ${step} from ${monthShort(first)}${e.until ? ` to ${monthShort(monthIndex(e.until))}` : ', no end'}`
  }
  return `${amount} once, in ${monthShort(first)}`
}
