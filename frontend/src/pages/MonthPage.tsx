import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from '@tanstack/react-router'
import { getMonth } from '#/features/transactions/api'
import { financesQueries } from '#/features/transactions/queries'
import {
  formatBRL,
  formatDay,
  isIsoMonth,
  isSeries,
  isoMonth,
  monthIndex,
  monthIndexOf,
  monthName,
  monthShort,
  seriesSpan,
} from '@/lib/entries.ts'
import type {
  Entry,
  EntryType,
  Occurrence,
  StoredEntry,
} from '@/lib/entries.ts'
import { useIsDesktop } from '@/hooks/useIsDesktop.ts'
import { useNotice } from '@/hooks/useNotice.ts'
import { EntryPanel } from '@/components/EntryPanel.tsx'
import { EntryList } from '@/components/EntryList.tsx'
import { MonthPanel } from '@/components/MonthPanel.tsx'
import { NotFound } from '@/components/NotFound.tsx'
import { SiteHeader } from '@/components/SiteHeader.tsx'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog.tsx'
import { Toast } from '@/components/ui/Toast.tsx'
import { ChevronIcon } from '@/components/ui/icons.tsx'
import { navLink } from '@/components/ui/styles.ts'

const NOTHING_CHANGED = "Edits and deletes aren't saved yet — nothing changed."

type ApiEntry = StoredEntry & { installment_number: number | null }
type MonthData = { incomes: ApiEntry[]; expenses: ApiEntry[] }

// The API sends amount as a decimal string in reais.
const toOccs = (entries: ApiEntry[]): Occurrence[] =>
  entries.map((entry) => ({
    entry,
    cents: Math.round(Number(entry.amount) * 100),
    date: entry.date,
    label: entry.installment_number
      ? `Installment ${entry.installment_number}/${entry.installments}`
      : entry.category,
  }))
const sum = (occs: Occurrence[]) => occs.reduce((s, o) => s + o.cents, 0)

type Editing = { occ: Occurrence; scope: 'series' | 'occurrence' }

export function MonthPage() {
  const { month: param } = useParams({ from: '/month/$month' })
  const { data, isError } = useQuery<MonthData>({
    queryKey: financesQueries.month(param),
    queryFn: () => getMonth(param),
    enabled: isIsoMonth(param),
  })
  const now = monthIndexOf(new Date())
  const desktop = useIsDesktop()
  const [open, setOpen] = useState<EntryType | null>(null)
  const [editing, setEditing] = useState<Editing | null>(null)
  const [panelKey, setPanelKey] = useState(0)
  const [confirm, setConfirm] = useState<{
    action: 'edit' | 'delete'
    occ: Occurrence
  } | null>(null)
  const [notice, setNotice] = useNotice()
  const trigger = useRef<HTMLElement | null>(null)

  if (!isIsoMonth(param))
    return (
      <NotFound
        title="That isn't a month"
        hint="Month pages look like /month/2027-01."
      />
    )
  const index = monthIndex(param)
  const label = `${monthName(index)} ${Math.floor(index / 12)}`

  if (!data)
    return (
      <div className="min-h-screen pb-24 sm:pb-12">
        <SiteHeader />
        <main className="@container mx-auto max-w-[1440px] px-5 pt-4 sm:px-8 sm:pt-6 lg:px-12">
          <p className="text-[15px] text-mid">
            {isError ? `Couldn't load ${label}.` : `Loading ${label}…`}
          </p>
        </main>
      </div>
    )

  const incomes = toOccs(data.incomes)
  const expenses = toOccs(data.expenses)
  const month = {
    date: param,
    incomes: sum(incomes) / 100,
    expenses: sum(expenses) / 100,
    available: (sum(incomes) - sum(expenses)) / 100,
  }

  // The pressed button, not document.activeElement: Safari doesn't focus buttons on click.
  const remember = (
    el: HTMLElement | null = document.activeElement as HTMLElement | null,
  ) => {
    trigger.current = el
  }
  const openPanel = (type: EntryType, edit: Editing | null) => {
    setEditing(edit)
    setOpen(type)
    setPanelKey((k) => k + 1)
  }
  const closePanel = () => {
    setOpen(null)
    setEditing(null)
    trigger.current?.focus()
  }
  const closeConfirm = () => {
    setConfirm(null)
  }
  const startEdit = (occ: Occurrence, el: HTMLElement) => {
    remember(el)
    if (isSeries(occ.entry)) setConfirm({ action: 'edit', occ })
    else openPanel(occ.entry.type, { occ, scope: 'series' })
  }
  const startDelete = (occ: Occurrence, el: HTMLElement) => {
    remember(el)
    setConfirm({ action: 'delete', occ })
  }
  const deleted = () => {
    closeConfirm()
    setNotice(NOTHING_CHANGED)
  }

  const initial: Partial<Entry> = !editing
    ? { date: index === now ? undefined : `${param}-01` }
    : editing.scope === 'series'
      ? editing.occ.entry
      : {
          ...editing.occ.entry,
          amountCents: editing.occ.cents,
          date: editing.occ.date,
          repeat: { kind: 'once' },
        }

  return (
    <div className="min-h-screen lg:flex">
      <div inert={!!open && !desktop} className="min-w-0 flex-1 pb-24 sm:pb-12">
        <SiteHeader />

        <main className="@container mx-auto max-w-[1440px] px-5 pt-4 sm:px-8 sm:pt-6 lg:px-12">
          <nav
            aria-label="Months"
            className="mb-4 flex items-center justify-between gap-4"
          >
            <Link to="/" className={navLink}>
              <ChevronIcon dir="left" />
              All months
            </Link>
            <div className="flex gap-1">
              <Link
                to="/month/$month"
                params={{ month: isoMonth(index - 1) }}
                className={navLink}
                aria-label={`Previous month, ${monthShort(index - 1)}`}
              >
                <ChevronIcon dir="left" />
                <span className="hidden sm:inline">
                  {monthShort(index - 1)}
                </span>
              </Link>
              <Link
                to="/month/$month"
                params={{ month: isoMonth(index + 1) }}
                className={navLink}
                aria-label={`Next month, ${monthShort(index + 1)}`}
              >
                <span className="hidden sm:inline">
                  {monthShort(index + 1)}
                </span>
                <ChevronIcon />
              </Link>
            </div>
          </nav>

          <MonthPanel
            month={month}
            current={index === now}
            onAdd={(type) => {
              if (!open) remember()
              openPanel(type, null)
            }}
            showActions={!open}
          />

          {incomes.length || expenses.length ? (
            <div className="mt-10 grid gap-10">
              <EntryList
                title="Income"
                occs={incomes}
                onEdit={startEdit}
                onDelete={startDelete}
              />
              <EntryList
                title="Expenses"
                occs={expenses}
                onEdit={startEdit}
                onDelete={startDelete}
              />
            </div>
          ) : (
            <p className="mt-10 rounded border-2 border-line bg-surface px-5 py-6 text-[15px]">
              <span className="font-semibold">No entries in {label} yet.</span>{' '}
              <span className="text-mid">
                Add an expense or income and it shows up here.
              </span>
            </p>
          )}

          <p className="mt-8 text-[13px] text-mid">
            Edits and deletes don't change anything yet.
          </p>
        </main>
      </div>

      {open && (
        <EntryPanel
          key={panelKey}
          type={open}
          onTypeChange={setOpen}
          onDraft={() => {}}
          onClose={closePanel}
          onSubmit={() => {
            closePanel()
            setNotice(
              editing
                ? NOTHING_CHANGED
                : "Preview only — entries aren't saved yet.",
            )
          }}
          // shortcut: no "pushes later months short" warning, the API returns one month; restore once there's a multi-month endpoint.
          shortMonths={[]}
          start={index}
          initial={initial}
          edit={
            editing
              ? editing.scope === 'series'
                ? { scope: 'series' }
                : { scope: 'occurrence', monthName: label }
              : undefined
          }
        />
      )}

      {confirm && (
        <ConfirmDialog
          {...confirmCopy(confirm.action, confirm.occ, label)}
          onChoose={(scope) => {
            if (confirm.action === 'delete') return deleted()
            setConfirm(null)
            openPanel(confirm.occ.entry.type, { occ: confirm.occ, scope })
          }}
          onClose={closeConfirm}
          returnFocus={trigger.current}
        />
      )}

      <Toast notice={notice} />
    </div>
  )
}

function confirmCopy(
  action: 'edit' | 'delete',
  occ: Occurrence,
  label: string,
) {
  const name = `“${occ.entry.description}”`
  const verb = action === 'edit' ? 'Edit' : 'Delete'
  if (!isSeries(occ.entry)) {
    return {
      title: `Delete ${name}?`,
      body: `${formatBRL(occ.cents)} on ${formatDay(occ.date)}.`,
      choices: [['series', 'Delete'] as const],
    }
  }
  return {
    title: `${verb} ${name}?`,
    body: `${formatBRL(occ.cents)} in ${label}, part of: ${seriesSpan(occ.entry)}.`,
    choices: [
      ['occurrence', `${verb} only ${label}`] as const,
      ['series', `${verb} the whole series`] as const,
    ],
  }
}
