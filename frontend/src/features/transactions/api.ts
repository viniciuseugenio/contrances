import { customFetch } from "#/lib/api";

export async function getHomePageMonths() {
  return await customFetch('/months/home-page/')
}
