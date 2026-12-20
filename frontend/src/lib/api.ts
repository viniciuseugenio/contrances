export async function customFetch(endpoint: string, options?: RequestInit) {
  const response = await fetch(`http://localhost:8000/${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const data = await response.json()
  return data
}
