import { Link } from '@tanstack/react-router'
import { SiteHeader } from './SiteHeader.tsx'
import { ChevronIcon } from '@/components/ui/icons.tsx'

export function NotFound({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-[1440px] px-5 pt-8 sm:px-8 lg:px-12">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-mid">{hint}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1.5 font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-mid"
        >
          <ChevronIcon dir="left" />
          All months
        </Link>
      </main>
    </div>
  )
}
