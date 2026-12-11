import { createFileRoute } from '@tanstack/react-router'
import { YearPage } from '@/pages/YearPage.tsx'

export const Route = createFileRoute('/year/$year')({ component: YearPage })
