import { customFetch } from '#/lib/api'

export async function getHomePageMonths() {
  return await customFetch('months/home-page/')
}

export async function getMonth(month: string) {
  return await customFetch(`months/${month}`, {
    method: 'GET',
  })
}
