export function Toast({ notice }: { notice: string }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-5 sm:bottom-6"
    >
      {notice && (
        <p className="pointer-events-auto rounded border-2 border-mid bg-surface px-4 py-3 text-sm font-medium">
          {notice}
        </p>
      )}
    </div>
  )
}
