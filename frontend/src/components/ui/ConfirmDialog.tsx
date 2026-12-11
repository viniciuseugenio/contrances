import { useEffect, useRef } from 'react'

/** Native modal dialog: traps focus, Esc cancels. Focus starts on Cancel so a stray Enter deletes nothing. */
export function ConfirmDialog({
  title,
  body,
  choices,
  onChoose,
  onClose,
  returnFocus,
}: {
  title: string
  body: string
  choices: readonly (readonly ['series' | 'occurrence', string])[]
  onChoose: (scope: 'series' | 'occurrence') => void
  onClose: () => void
  returnFocus: HTMLElement | null
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    d.querySelector<HTMLElement>('[data-cancel]')?.focus()
    return () => {
      // Focus can't leave a modal dialog until it closes, so the dialog hands it back itself.
      d.close()
      returnFocus?.focus()
    }
  }, [returnFocus])
  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // Keep Esc from also reaching the entry panel's document-level listener.
      onKeyDown={(e) => e.key === 'Escape' && e.stopPropagation()}
      className="m-auto w-[calc(100%-2.5rem)] max-w-md rounded border-2 border-mid bg-surface p-6 text-ink backdrop:bg-ink/40"
    >
      <h2 id="confirm-title" className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-2 text-[15px] text-mid">{body}</p>
      <div className="mt-6 grid gap-2">
        {choices.map(([scope, text], i) => (
          <button
            key={scope}
            type="button"
            onClick={() => onChoose(scope)}
            className={`h-12 rounded border-2 px-5 font-semibold transition-colors duration-150 active:translate-y-px ${
              i === 0
                ? 'border-ink bg-ink text-page hover:border-mid hover:bg-mid'
                : 'border-line bg-surface text-ink hover:border-mid'
            }`}
          >
            {text}
          </button>
        ))}
        <button
          type="button"
          data-cancel
          onClick={onClose}
          className="h-12 rounded px-5 font-semibold text-ink transition-colors duration-150 hover:bg-track"
        >
          Cancel
        </button>
      </div>
    </dialog>
  )
}
