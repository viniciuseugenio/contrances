export const financesQueries = {
  all: () => ['finances'] as const,
  homePage: () => [...financesQueries.all(), 'home-page'] as const,
  month: (month: string) => [...financesQueries.all(), 'month', month] as const,
}
