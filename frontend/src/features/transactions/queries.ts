export const financesQueries = {
  all: () => ['finances'] as const,
  month: (month: string) => [...financesQueries.all(), 'month', month] as const,
}
