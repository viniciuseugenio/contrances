import { customFetch } from '#/lib/api'
import type { Entry } from '#/lib/entries'

export async function getHomePageMonths() {
  return await customFetch('months/home-page/')
}

export async function createEntry(data: Entry) {
  return await customFetch('entries/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function getMonth(month: string) {
  return await customFetch(`months/${month}`, {
    method: 'GET',
  })
}
