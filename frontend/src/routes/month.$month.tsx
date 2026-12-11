import { createFileRoute } from '@tanstack/react-router'
import { MonthPage } from '@/pages/MonthPage.tsx'

export const Route = createFileRoute('/month/$month')({ component: MonthPage })
