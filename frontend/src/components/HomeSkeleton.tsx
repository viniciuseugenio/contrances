const block = 'rounded-sm bg-track motion-safe:animate-pulse'

/** Placeholder for the home page months. Sizes mirror MonthPanel and MonthCard so nothing jumps when data arrives. */
export function HomeSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading months…
      </p>
      <div aria-hidden>
        <div className="grid gap-6 rounded border-2 border-mid bg-surface p-6 @xl:grid-cols-2 @xl:p-8 @5xl:grid-cols-[1.1fr_1fr_auto] @5xl:items-center @5xl:gap-12">
          <div>
            <div className={`h-8 w-48 ${block}`} />
            <div className={`mt-4 h-20 max-w-72 sm:h-23 @5xl:h-15 ${block}`} />
          </div>
          <div>
            <div className="h-12 border-b border-line py-3">
              <div className={`h-full ${block}`} />
            </div>
            <div className="h-12 border-b border-line py-3">
              <div className={`h-full ${block}`} />
            </div>
            <div className={`mt-4 h-2.5 ${block}`} />
            <div className={`mt-1.5 h-5 w-36 ${block}`} />
            <div className={`mt-4 h-5 w-32 ${block}`} />
          </div>
          <div className="fixed inset-x-0 bottom-0 z-10 flex gap-3 border-t-2 border-line bg-page p-4 sm:static sm:col-span-full sm:border-0 sm:bg-transparent sm:p-0 @5xl:col-span-1 @5xl:min-w-52 @5xl:flex-col">
            <div
              className={`h-12 flex-1 sm:w-32 sm:flex-none @5xl:w-full ${block}`}
            />
            <div
              className={`h-12 flex-1 sm:w-32 sm:flex-none @5xl:w-full ${block}`}
            />
          </div>
        </div>

        <div className={`mt-10 mb-16 h-7 w-40 @xl:mb-4 ${block}`} />
        <div className="grid gap-3 sm:gap-4 @5xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="flex h-[178px] flex-col justify-between rounded border-2 border-line bg-surface p-4 @xl:h-[118px] @xl:flex-row @xl:items-center @xl:p-5 @5xl:h-[302px] @5xl:flex-col @5xl:items-stretch"
            >
              <div className={`h-7 w-28 ${block}`} />
              <div className={`h-9 @xl:h-16 @xl:w-1/2 @5xl:w-full ${block}`} />
              <div className={`h-8 w-32 ${block}`} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
